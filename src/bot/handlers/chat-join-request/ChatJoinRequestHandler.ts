import type { AllowedUpdate, MyBot } from "../../../types/bot"
import type ChatJoinRequestAction from "../../actions/base/ChatJoinRequestAction"
import BaseHandler from "../base/BaseHandler"

export default class ChatJoinRequestHandler extends BaseHandler<ChatJoinRequestAction> {
    protected override _allowedUpdates: AllowedUpdate[] = ['chat_join_request']

    override async setup(bot: MyBot): Promise<void> {
        bot.on(
            'chat_join_request',
            async (ctx, next) => {
                const id = ctx.vars.id
                const chatId = ctx.vars.chatId
                if (!chatId) return next()

                for (const [_, action] of this._container) {
                    await action.execute({
                        chatId,
                        id,
                        ctx,
                    })
                }

                return next()
            }
        )
    }
}