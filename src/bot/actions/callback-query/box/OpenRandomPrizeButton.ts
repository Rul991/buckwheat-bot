import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import { EmptyButtonDataSchema, type EmptyButtonData } from "../../../../protos/proto_pb"
import type { CallbackQueryActionOptions } from "../../../../types/action-options"
import type { CallbackQueryExecuteResult } from "../../../../types/results"
import CallbackQueryAction from "../../base/CallbackQueryAction"
import RankUtils from "../../../../utils/db/RankUtils"
import BalanceService from "../../../../db/services/money/BalanceService"
import RandomUtils from "../../../../utils/math/RandomUtils"
import MessageUtils from "../../../../utils/bot/MessageUtils"
import TtlCache from "../../../../utils/cache/TtlCache"
import RandomPrizeOpeningService from "../../../../db/services/box/RandomPrizeOpeningService"

class OpenRandomPrizeButton extends CallbackQueryAction<EmptyButtonData> {
    private readonly _award = {
        min: 0,
        max: 50,
        best: 100,
        bestKey: 1
    } as const
    private readonly _cacheTtl = 60_000
    private readonly _cacheMaxSize = 1000

    private _cache: TtlCache<string, true> = new TtlCache({
        ttl: this._cacheTtl,
        maxSize: this._cacheMaxSize
    })

    override schema: GenMessage<EmptyButtonData> = EmptyButtonDataSchema
    override defaultTextKey: string = 'box/open-button'
    override minimumRank: number = RankUtils.min
    override settingId: number = 51
    override name: string = 'box'

    private _getMoney(botMoney: number): number {
        const availableMoney = Math.max(0, botMoney)
        const rawMoney = RandomUtils.range(
            this._award.min,
            this._award.max
        )
        const money = rawMoney == this._award.bestKey ?
            this._award.best :
            rawMoney

        return Math.min(money, availableMoney)
    }

    protected override async _execute(options: CallbackQueryActionOptions<EmptyButtonData>): Promise<CallbackQueryExecuteResult> {
        const {
            chatId,
            id,
            ctx
        } = options
        const msgId = ctx.msgId

        const key = `${chatId}:${id}:${msgId}`
        const isOpened = this._cache.get(key)
        if(isOpened) return

        const botId = ctx.me.id
        const botBalance = await BalanceService.get(chatId, botId)
        const botMoney = botBalance?.total ?? 0

        const user = await ctx.vars.user.get()
        const gift = this._getMoney(botMoney)

        this._cache.set(key, true)
        await Promise.all([
            MessageUtils.deleteMessages(ctx),
            BalanceService.transfer({
                chatId,
                target: id,
                owner: botId,
                money: gift
            }),
            RandomPrizeOpeningService.open(chatId, id),
            MessageUtils.reply(
                ctx,
                'box/opened',
                {
                    vars: {
                        user,
                        money: gift
                    }
                }
            )
        ])
    }
}

export default new OpenRandomPrizeButton()