import { exec } from "child_process"
import { IS_PROD } from "../../../../../consts/env"
import type { BuckwheatCommandOptions } from "../../../../../types/action-options"
import type { BuckwheatCommandExecuteResult } from "../../../../../types/results"
import MessageEntityUtils from "../../../../../utils/bot/MessageEntityUtils"
import BuckwheatCommand from "../../../base/BuckwheatCommand"
import MessageUtils from "../../../../../utils/bot/MessageUtils"
import Logger from "../../../../../utils/logs/Logger"
import type { BotContext } from "../../../../../types/bot"
import UserService from "../../../../../db/services/user/UserService"
import type User from "../../../../../db/entities/user/User"
import BalanceService from "../../../../../db/services/money/BalanceService"
import StringUtils from "../../../../../utils/string/StringUtils"
import TimeUtils from "../../../../../utils/time/TimeUtils"
import { MILLISECONDS_IN_SECOND } from "../../../../../consts/time"
import { boxKeyboard } from "../../../../keyboards/keyboard"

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

    private _htmlToPug(ctx: BotContext, html: string) {
        const marked = html.replace(/\n/g, '<br data-nl/>')

        exec(`printf %s ${JSON.stringify(marked)} | bunx xhtml2pug -b -s 4`,
            async (_, stdout) => {
                const pug = stdout.replace(
                    /^([ \t]*)br\(data-nl\)[ \t]*$/gm,
                    (_: string, indent: string, offset: number, full: string) => {
                        const before = full.slice(0, offset)
                        const lastNL = before.lastIndexOf('\n', before.length - 2)
                        const prevLine = lastNL === -1
                            ? before.slice(0, Math.max(0, before.length - 1))
                            : before.slice(lastNL + 1, before.length - 1)

                        if (prevLine.includes('|')) {
                            return indent + '|'
                        }
                        return indent + '|\n' + indent + '|'
                    }
                )
                const vars = {
                    pugText: pug,
                }

                Logger.debug(
                    'html to pug',
                    vars
                )
                await MessageUtils.reply(
                    ctx,
                    'dev/pug',
                    {
                        vars
                    }
                )
            }
        )
    }

    // private async _giveItems(chatId: number, id: number) {
    //     const count = 1_000_000
    //     for (const item of inventoryItems) {
    //         await InventoryItemService.add({
    //             chatId,
    //             id,
    //             item,
    //             count
    //         })
    //     }
    // }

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
            other,
            chatId,
            id
        } = options

        const html = MessageEntityUtils.messageToHtml(ctx.msg)
        if (other) {
            return this._htmlToPug(ctx, html)
        }

        await this._giveMoney(chatId, id)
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
