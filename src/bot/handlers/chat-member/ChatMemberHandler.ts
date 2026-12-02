import type { AllowedUpdate, MyBot } from "../../../types/bot"
import Logger from "../../../utils/logs/Logger"
import type ChatMemberAction from "../../actions/base/ChatMemberAction"
import BaseHandler from "../base/BaseHandler"

export default class ChatMemberHandler extends BaseHandler<ChatMemberAction> {
    protected override _allowedUpdates: AllowedUpdate = 'chat_member'
    override async setup(bot: MyBot): Promise<void> {
        bot.on(
            'chat_member',
            async (ctx, next) => {
                const {
                    new_chat_member: newChatMember,
                    old_chat_member: oldChatMember
                } = ctx.chatMember

                const id = oldChatMember.user.id
                const chatId = ctx.vars.chatId
                Logger.debug(
                    'ChatMemberHandler.setup | on chat_member',
                    {
                        id,
                        chatId
                    }
                )
                if (!chatId) return next()

                for (const [_, action] of this._container) {
                    await action.execute({
                        chatId,
                        id,
                        ctx,
                        oldChatMember,
                        newChatMember
                    })
                }

                return next()
            }
        )
    }
}