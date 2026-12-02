import { Bot, HttpError } from "grammy"
import type { AllowedUpdate, MyBot } from "../../types/bot"
import { BASE_URL, BOT_TOKEN, CHAT_ID, DEV_ID, IS_DEV, IS_PROD } from "../../consts/env"
import type BaseHandler from "../handlers/base/BaseHandler"
import type BaseAction from "../actions/base/BaseAction"
import Logger from "../../utils/logs/Logger"
import MessageUtils from "../../utils/bot/MessageUtils"
import i18n from "@grully/i18n"
import i18nPug from "@grully/i18n-pug"
import { autoRetry } from "@grammyjs/auto-retry"
import { limit } from '@grammyjs/ratelimiter'
import { START_MESSAGE } from "../../consts/env"
import { conversations } from "@grammyjs/conversations"
import { setContextVarsAndData } from "../middlewares/middlewares"
import { MILLISECONDS_IN_SECOND, SECONDS_IN_MINUTE } from "../../consts/time"
import CommandUtils from "../../utils/command/CommandUtils"

export default class TelegramBot {
    private _bot: MyBot
    private _handlers: BaseHandler<BaseAction>[]
    private _allowedUpdates: Set<AllowedUpdate>

    constructor() {
        this._bot = new Bot(
            BOT_TOKEN,
            {
                client: {
                    apiRoot: BASE_URL
                }
            }
        ) as MyBot
        this._handlers = []
        this._allowedUpdates = new Set()
    }

    add(...handlers: BaseHandler<BaseAction>[]) {
        this._handlers.push(...handlers)
        for (const handler of handlers) {
            for (const update of handler.allowedUpdates) {
                this._allowedUpdates.add(update)
            }
        }
    }

    private async _setupMiddlewares() {
        this._bot.use(
            limit({
                keyGenerator(ctx) {
                    const commandStrings = ctx.msg?.text ?
                        CommandUtils.getCommandStrings(ctx.msg.text ?? '') :
                        undefined

                    ctx.vars = {
                        ...ctx.vars,
                        commandStrings
                    }

                    const notLimited = Boolean(!ctx.update.callback_query && !commandStrings)
                    if (notLimited) {
                        return Math.random().toString(16)
                    }

                    return ctx.chatId?.toString() ?? ''
                },
                limit: 3,
                timeFrame: MILLISECONDS_IN_SECOND * 3,
            })
        )

        Logger.log('[i18n] started')
        const i18nMiddleware = i18n({
            folder: 'locales',
            defaultLocale: 'ru',
            isDebug: IS_DEV,
            plugin: i18nPug({
                debug: false,
            }),
            needCache: IS_PROD,
        })
        Logger.log('[i18n] ended')

        this._bot.i18n = i18nMiddleware.i18n
        this._bot.use(i18nMiddleware)
        this._bot.use(setContextVarsAndData)

        this._bot.use(conversations({
            onEnter(id, ctx) {
                Logger.system('conversations.onEnter', id, ctx.chat, ctx.from, ctx.message)
            },
            onExit(id, ctx) {
                Logger.system('conversations.onExit', id, ctx.chat, ctx.from, ctx.message)
            },
        }))
    }

    private async _setupTransformers() {
        this._bot.api.config.use(autoRetry({
            maxDelaySeconds: SECONDS_IN_MINUTE * 3,
            maxRetryAttempts: 5,
            rethrowHttpErrors: true,
            rethrowInternalServerErrors: true
        }))

        this._bot.api.config.use(
            async (prev, method, payload, abort) => {
                Logger.system('grammy', method, payload, abort)
                return prev(
                    method,
                    payload,
                    abort
                )
            }
        )
    }

    private async _setupHandlers() {
        for (const handler of this._handlers) {
            await handler.setup(this._bot)
        }
    }

    private async _setup() {
        await this._setupMiddlewares()
        await this._setupHandlers()
        await this._setupTransformers()
        await this._catch()
    }

    private async _catch() {
        this._bot.catch(async e => {
            const {
                ctx
            } = e

            if (e.error instanceof HttpError) {
                throw e.error
            }

            Logger.error('bot.catch', e)
            await Promise.all([
                MessageUtils.reply(
                    ctx,
                    'error/catch/dev',
                    {
                        chatId: DEV_ID,
                        vars: {
                            error: e,
                            chat: ctx.chat,
                            message: ctx.msg,
                            user: ctx.from
                        }
                    }
                ),
                MessageUtils.reply(
                    ctx,
                    'error/catch/user'
                )
            ])
        })
    }

    async run() {
        await this._setup()

        const allowedUpdates = this._allowedUpdates.values().toArray()
        return this._bot.start({
            drop_pending_updates: IS_PROD,
            allowed_updates: allowedUpdates,
            onStart: async (botInfo) => {
                Logger.log(
                    '[bot]',
                    {
                        ...botInfo,
                        allowedUpdates,
                    }
                )
                if (IS_DEV) return

                this._bot.api.sendMessage(
                    CHAT_ID,
                    START_MESSAGE,
                    {
                        parse_mode: 'HTML'
                    }
                ).catch(e => Logger.error('bot.onStart', e))
            },
        })
    }
}