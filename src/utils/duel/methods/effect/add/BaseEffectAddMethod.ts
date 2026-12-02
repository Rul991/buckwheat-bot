import type { GrullyI18nVars } from "@grully/i18n"
import DuelEffectService from "../../../../../db/services/duel/DuelEffectService"
import type { MethodPreCheckOptions, MethodExecuteOptions, MethodGetSuccessTextOptions, BaseEffectAddMethodOptions } from "../../../../../types/skill-methods"
import type Skill from "../../../skill/Skill"
import SkillMethod from "../../base/SkillMethod"

export default abstract class BaseEffectAddMethod extends SkillMethod {
    protected override _key: string = 'effect/add'
    skill: Skill
    power: number

    protected override async _precheck(_options: MethodPreCheckOptions): Promise<boolean> {
        return true
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            chatId,
            target,
            caster,
            data
        } = options

        await DuelEffectService.add({
            chatId,
            target: target.id,
            caster: caster.id,
            steps: data,
            skill: this.skill,
            power: this.power
        })
    }

    override getSuccessTextVars(options: MethodGetSuccessTextOptions): GrullyI18nVars {
        const {
            ctx
        } = options

        return {
            ...super.getSuccessTextVars(options),
            skill: this.skill.getTitle(ctx)
        }
    }

    constructor({
        strategy,
        skill,
        power
    }: BaseEffectAddMethodOptions) {
        super(strategy)
        this.skill = skill
        this.power = power
    }
}