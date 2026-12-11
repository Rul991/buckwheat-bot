import Chat from "../../../db/entities/chat/Chat"
import ChatService from "../../../db/services/chat/ChatService"
import UserService from "../../../db/services/user/UserService"
import type { BotUseActionOptions } from "../../../types/action-options"
import BotUseAction from "../base/UseAction"

export default class CreateProfileUseAction extends BotUseAction {
    override async execute(options: BotUseActionOptions): Promise<boolean | void> {
        const {
            chatId,
            id,
            ctx
        } = options
        if (!chatId) return

        if (ctx.chat) {
            const chat = await ctx.vars.chat.get()
            if (!chat) {
                ctx.vars.chat.set(
                    await ChatService.create(
                        new Chat({
                            id: chatId,
                            title: ctx.chat.title ?? ctx.chat.first_name
                        })
                    )
                )
            }
        }

        if (ctx.from) {
            const user = await ctx.vars.user.get()
            if (!user) {
                ctx.vars.user.set(
                    await UserService.defaultCreate(
                        chatId,
                        id,
                        ctx.from
                    )
                )
            }
        }
    }
}