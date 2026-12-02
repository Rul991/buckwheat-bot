import { setTimeout } from "node:timers/promises"
import { MAX_DEBT_VALUE } from "../../../consts/number"
import type { DiceActionOptions } from "../../../types/action-options"
import type { Dices } from "../../../types/unions"
import MessageUtils from "../../../utils/bot/MessageUtils"
import DiceAction from "../base/DiceAction"
import BalanceService from "../../../db/services/money/BalanceService"
import GameService from "../../../db/services/game/GameService"
import GrindUtils from "../../../utils/grind/GrindUtils"
import SettingValueService from "../../../db/services/settings/SettingValueService"
import { privateCasinoSetting } from "../../../resources/settings/chat"
import BusinessService from "../../../db/services/business/BusinessService"
import BusinessStockService from "../../../db/services/business/BusinessStockService"
import InventoryItemService from "../../../db/services/items/InventoryItemService"
import { casinoBoostItem, infinityCasinoItem } from "../../../resources/items/inventory"

type JackpotType = 'lose' | 'win' | 'jackpot'
type JackpotValues = {
    values: number[]
    prize: number
    type: JackpotType
}

type GetPrizeOptions = {
    chatId: number
    id: number
    type: JackpotType
    rawPrize: number
}

export default class CasinoDiceAction extends DiceAction {
    override settingId: number = 31
    private readonly _jackpotValues: JackpotValues[] = [
        {
            values: [1, 22, 43],
            prize: 5,
            type: 'win'
        },
        {
            values: [64],
            prize: 10,
            type: 'jackpot'
        }
    ]
    private readonly _loseValue: JackpotValues = {
        values: [],
        prize: -1,
        type: 'lose'
    }

    private readonly _infinityCasinoPrize = 0
    private readonly _casinoBoostMultiplier = 2
    private readonly _delay = 1750

    override filename: string = 'casinodice'
    override name: Dices = '🎰'

    private _getJackpotValue(value: number): JackpotValues {
        const jackpotValue = this._jackpotValues
            .find(v => v.values.includes(value)) ?? this._loseValue

        return jackpotValue
    }

    private async _getPrize({
        chatId,
        id,
        type,
        rawPrize
    }: GetPrizeOptions): Promise<number> {
        if (type == 'lose') {
            if (await InventoryItemService.hasByUser({
                chatId,
                id,
                item: infinityCasinoItem
            })) {
                return this._infinityCasinoPrize
            }

            return rawPrize
        }

        const boost = +(await InventoryItemService.hasByUser({
            chatId,
            id,
            item: casinoBoostItem
        })) * this._casinoBoostMultiplier
        return boost * rawPrize
    }

    override async execute(options: DiceActionOptions): Promise<void> {
        const {
            ctx,
            chatId,
            id,
            value
        } = options
        const isPrivate = ctx.hasChatType('private')

        if (!isPrivate) {
            const privateCasinoSettingValue = await SettingValueService.get({
                id: chatId,
                setting: privateCasinoSetting
            })

            if (privateCasinoSettingValue.value) {
                await MessageUtils.reply(
                    ctx,
                    'casino/not-private'
                )
                return
            }
        }

        const casino = await BusinessService.createBuckwheat({
            ctx,
            type: 'casino'
        })
        const gameType = 'casino'
        const selfBalance = await ctx.vars.balance.get()
        const balance = selfBalance?.total ?? 0
        const jackpotValue = this._getJackpotValue(value)
        const {
            prize: rawPrize,
            type
        } = jackpotValue
        const prize = await this._getPrize({
            chatId,
            id,
            rawPrize,
            type
        })

        if (type == 'lose') {
            await GameService.lose({
                chatId,
                id,
                type: gameType
            })
        }
        else {
            await GameService.win({
                chatId,
                id,
                type: gameType
            })
        }

        if (balance + prize >= MAX_DEBT_VALUE) {
            const [ownersHasMoney] = await Promise.all([
                BusinessStockService.income(
                    casino.id,
                    -prize
                ),
            ])

            if (ownersHasMoney) {
                await Promise.all([
                    setTimeout(this._delay),
                    BalanceService.add({
                        chatId,
                        id,
                        money: prize
                    })
                ])
            }
            else {
                await MessageUtils.reply(
                    ctx,
                    'casino/owners-no-money'
                )
                return
            }

            const isSendMessage = await GrindUtils.isSendMessage(ctx, id)
            if (!isSendMessage) return

            await MessageUtils.reply(
                ctx,
                'casino/result',
                {
                    vars: {
                        prize,
                        user: await ctx.vars.user.get(),
                        type
                    }
                }
            )
        }
        else {
            await MessageUtils.deleteMessages(ctx)
        }
    }
}