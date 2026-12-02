import type { AllowedUpdate, MyBot } from "../../../types/bot"
import type NewChatMemberAction from "../../actions/base/NewChatMemberAction"
import BaseHandler from "../base/BaseHandler"

export default class NewChatMemberHandler extends BaseHandler<NewChatMemberAction> {
    protected override _allowedUpdates: AllowedUpdate = 'message'
    override async setup(bot: MyBot): Promise<void> {
        bot.on(
            'msg:new_chat_members',
            async (ctx, next) => {
                const id = ctx.vars.id
                const chatId = ctx.vars.chatId
                if (!(id && chatId)) return next()

                for (const [_, action] of this._container) {
                    const options = {
                        ctx,
                        chatId,
                        id,
                        users: ctx.msg.new_chat_members
                    }
                    
                    await action.execute(options)
                }

                return next()
            }
        )
    }
}