import { IS_PROD } from "../../../../../consts/env"
import type { BuckwheatCommandOptions } from "../../../../../types/action-options"
import type { BuckwheatCommandExecuteResult } from "../../../../../types/results"
import BuckwheatCommand from "../../../base/BuckwheatCommand"
import MessageUtils from "../../../../../utils/bot/MessageUtils"
import type { BotContext } from "../../../../../types/bot"
import UserService from "../../../../../db/services/user/UserService"
import type User from "../../../../../db/entities/user/User"
import BalanceService from "../../../../../db/services/money/BalanceService"
import StringUtils from "../../../../../utils/string/StringUtils"
import TimeUtils from "../../../../../utils/time/TimeUtils"
import { MILLISECONDS_IN_SECOND } from "../../../../../consts/time"
import { boxKeyboard } from "../../../../keyboards/keyboard"
import InventoryItemService from "../../../../../db/services/items/InventoryItemService"
import { lootboxItem } from "../../../../../resources/items/inventory"

type GetUserOptions = {
    chatId: number
    id: number
    needId: number
    ctx: BotContext
}


export default class DevCommand extends BuckwheatCommand {
    override name: string = 'дев'
    override aliases: string[] = ['дебаг']
    override minimumRank: number = 0
    override isShow: boolean = false
    override settingId: number = 10
    override filename: string = ''

    private async _giveItems(chatId: number, id: number) {
        const count = 1_000_000_000
        for (const item of [lootboxItem]) {
            await InventoryItemService.add({
                chatId,
                id,
                item,
                count
            })
        }
    }

    private async _giveMoney(chatId: number, id: number) {
        return await BalanceService.add({
            chatId,
            id,
            money: 125_000
        })
    }

    protected async _getUser({ chatId, id, needId, ctx }: GetUserOptions): Promise<User | undefined> {
        return needId == id ?
            await ctx.vars.user.get() :
            await UserService.get(chatId, needId)
    }

    private async _dev(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        const {
            ctx,
            chatId,
            id
        } = options

        await Promise.all([
            this._giveMoney(chatId, id),
            this._giveItems(chatId, id)
        ])
        return {
            key: 'dev/done',
            options: {
                keyboard: await boxKeyboard(ctx, {})
            }
        }
    }

    private async _prod(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        const {
            other = '',
            ctx
        } = options

        new Promise<void>(async (resolve) => {
            const tries = StringUtils.getNumberFromString(other, 3)
            let total = 0
            let min = Infinity
            let max = -Infinity

            await MessageUtils.reply(
                ctx,
                'dev/ping/start',
                {
                    vars: {
                        tries
                    }
                }
            )

            for (let _ = 0; _ < tries; _++) {
                const startTime = Date.now()
                await ctx.api.getMe()

                const elapsed = TimeUtils.getElapsed(startTime)
                total += elapsed
                min = Math.min(min, elapsed)
                max = Math.max(max, elapsed)

                await Bun.sleep(MILLISECONDS_IN_SECOND)
            }

            await MessageUtils.reply(
                ctx,
                'dev/ping/end',
                {
                    vars: {
                        total,
                        avg: total / tries,
                        min,
                        max
                    }
                }
            )
            resolve()
        })
    }

    override async execute(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        if (IS_PROD) {
            return this._prod(options)
        }

        return this._dev(options)
    }
}
