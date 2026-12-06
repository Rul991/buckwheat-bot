import UserRankService from "../../../../../db/services/user/UserRankService"
import UserService from "../../../../../db/services/user/UserService"
import type { BuckwheatCommandOptions } from "../../../../../types/action-options"
import type { BuckwheatCommandExecuteResult } from "../../../../../types/results"
import RankUtils from "../../../../../utils/db/RankUtils"
import StringUtils from "../../../../../utils/string/StringUtils"
import BuckwheatCommand from "../../../base/BuckwheatCommand"

export default class RankCommand extends BuckwheatCommand {
    override aliases: string[] = ['ранк']
    override minimumRank: number = RankUtils.admin
    override settingId: number = 36
    override name: string = 'ранг'

    override isSupportReply: boolean = true
    override needData: boolean = true
    override filename: string = 'rank'

    override async execute(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        const {
            ctx,
            replyOrUserFrom,
            id,
            chatId,
            other,
        } = options

        const user = await ctx.vars.user.require()
        const userRank = user.rank

        if(!other) {
            return {
                key: 'rank/no-other',
                options: {
                    vars: {
                        rank: await RankUtils.getVars(ctx, chatId, userRank)
                    }
                }
            }
        }

        const newRank = StringUtils.getNumberFromString(other, RankUtils.min)
        if (!RankUtils.isClamp(newRank)) {
            return {
                key: 'rank/out-bounds',
            }
        }

        const isOwner = await ctx.vars.isOwner.get()
        const replyId = replyOrUserFrom.id
        const isSelf = replyId == id

        const reply = isSelf ? user : await UserService.get(chatId, replyId)

        const replyRank = isOwner || isSelf ?
            userRank :
            await UserRankService.get(chatId, replyId) ?? RankUtils.min
        const needRank = Math.max(
            newRank,
            replyRank
        ) + 1

        if (!(isOwner || RankUtils.has(userRank, needRank))) {
            return {
                key: 'rank/low-rank',
                options: {
                    vars: {
                        needRank: await RankUtils.getVars(ctx, chatId, needRank),
                        userRank: await RankUtils.getVars(ctx, chatId, userRank),
                        user,
                        reply
                    }
                }
            }
        }

        await UserRankService.set(chatId, replyId, newRank)
        return {
            key: 'rank/changed',
            options: {
                vars: {
                    newRank: await RankUtils.getVars(ctx, chatId, newRank),
                    reply
                }
            }
        }
    }
}