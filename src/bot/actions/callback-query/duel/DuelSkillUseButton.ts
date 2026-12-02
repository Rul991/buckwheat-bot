import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import { type DuelSkillUseButtonData, DuelSkillUseButtonDataSchema } from "../../../../protos/duels_pb"
import type { CallbackQueryActionOptions } from "../../../../types/action-options"
import type { CallbackQueryExecuteResult } from "../../../../types/results"
import RankUtils from "../../../../utils/db/RankUtils"
import CallbackQueryAction from "../../base/CallbackQueryAction"
import DuelStepService from "../../../../db/services/duel/DuelStepService"
import SkillRegistry from "../../../../utils/duel/skill/SkillRegistry"
import SelectedSkillsService from "../../../../db/services/duel/SelectedSkillsService"
import SkillExecutor from "../../../../utils/duel/skill/SkillExecutor"
import MessageUtils from "../../../../utils/bot/MessageUtils"
import SkillPresenter from "../../../../utils/duel/skill/SkillPresenter"
import DuelStep from "../../../../db/entities/duel/DuelStep"
import DuelistService from "../../../../db/services/duel/DuelistService"
import LevelService from "../../../../db/services/level/LevelService"
import BalanceService from "../../../../db/services/money/BalanceService"
import UserService from "../../../../db/services/user/UserService"
import type { MethodParticipant } from "../../../../types/skill-methods"
import LazyValue from "../../../../utils/cache/LazyValue"
import DuelUtils from "../../../../utils/duel/duel/DuelUtils"
import DuelService from "../../../../db/services/duel/DuelService"
import DuelEffectService from "../../../../db/services/duel/DuelEffectService"
import Logger from "../../../../utils/logs/Logger"

class DuelSkillUseButton extends CallbackQueryAction<DuelSkillUseButtonData> {
    private readonly _nonEffectPower = 1
    override schema: GenMessage<DuelSkillUseButtonData> = DuelSkillUseButtonDataSchema
    override defaultTextKey: string = 'duel/button/use'
    override minimumRank: number = RankUtils.min
    override settingId: number = 196
    override name: string = 'duelskilluse'

    protected override async _getId(options: CallbackQueryActionOptions<DuelSkillUseButtonData>): Promise<number | number[] | undefined> {
        return await options.ctx.vars.duel.currentDuelist.get()
    }

    protected override async _execute(options: CallbackQueryActionOptions<DuelSkillUseButtonData>): Promise<CallbackQueryExecuteResult> {
        const {
            data,
            ctx,
            chatId,
            id
        } = options

        const {
            skillId
        } = data

        const skill = SkillRegistry.get(skillId)
        if (!skill) {
            return {
                key: 'skills/message/not-exist'
            }
        }

        const level = await ctx.vars.level.get()
        const user = await ctx.vars.user.require()
        const className = user.className

        const canUse = await SelectedSkillsService.canUse({
            chatId,
            id,
            skill,
            level,
            className
        })
        if (!canUse) {
            return {
                key: 'duel/message/use/cant',
                vars: {
                    skill: skill.getTitle(ctx)
                }
            }
        }

        const duel = await ctx.vars.duel.duel.require()
        const currentStep = await DuelStepService.getCurrent(chatId)
        if (!currentStep) {
            const duelist = id
            await DuelStepService.create(
                new DuelStep({
                    duelist,
                    chatId,
                    duel,
                })
            )
        }

        const casterId = ctx.vars.id
        const enemyId = DuelUtils.getEnemy(duel, casterId)

        const caster: MethodParticipant = {
            id: casterId,
            user: ctx.vars.user,
            duelist: ctx.vars.duelist,
            level: ctx.vars.level,
            balance: ctx.vars.balance
        }

        const enemy: MethodParticipant = {
            id: enemyId,
            user: new LazyValue(() => UserService.get(chatId, enemyId)),
            duelist: new LazyValue(() => DuelistService.get(chatId, enemyId)),
            level: new LazyValue(() => LevelService.getCurrentLevel(chatId, enemyId)),
            balance: new LazyValue(() => BalanceService.get(chatId, enemyId))
        }

        const executeResult = await SkillExecutor.execute({
            skill,
            ctx,
            caster,
            target: enemy,
            power: this._nonEffectPower
        })

        if (!executeResult.ok) {
            return {
                key: executeResult.failKey,
                isAlert: true
            }
        }

        const effects = await DuelEffectService.getAllByChatId(chatId)
        for (const effect of effects) {
            const {
                skillId,
                target: targetId,
                caster: casterId,
                power
            } = effect

            const skill = SkillRegistry.get(skillId)
            if (!skill) continue

            await SkillExecutor.execute({
                ctx,
                target: targetId == caster.id ? caster : enemy,
                caster: casterId == caster.id ? caster : enemy,
                skill,
                power
            })
        }
        await DuelEffectService.step(chatId)

        const loser = await DuelService.whoLose(chatId)
        if (loser) {
            await DuelUtils.end({
                duel,
                loser,
                ctx,
                isDelete: true,
                isKick: true
            })
            return
        }

        const nextStep = await DuelStepService.getCurrent(chatId)
        const duelist = nextStep?.nextDuelist ?? DuelUtils.getEnemy(
            duel,
            await ctx.vars.duel.currentDuelist.get()
        )
        await DuelStepService.create(
            new DuelStep({
                duelist,
                chatId,
                duel,
            })
        )
        ctx.vars.duel.currentDuelist.update()

        const { datas, attack } = executeResult
        Logger.debug(
            'DuelSkillUseButton._execute | executeResult',
            executeResult
        )
        const {
            key,
            options: messageOptions
        } = await SkillPresenter.attack({
            attack,
            ctx,
            skill,
            casterDatas: datas.caster,
            targetDatas: datas.target
        })

        await Promise.all([
            MessageUtils.deleteMessages(ctx),
            MessageUtils.reply(
                ctx,
                key,
                messageOptions
            )
        ])
    }
}

export default new DuelSkillUseButton()
