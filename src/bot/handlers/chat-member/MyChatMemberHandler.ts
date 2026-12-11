import type { AllowedUpdate, MyBot } from "../../../types/bot"
import type MyChatMemberAction from "../../actions/base/MyChatMemberAction"
import BaseHandler from "../base/BaseHandler"

export default class MyChatMemberHandler extends BaseHandler<MyChatMemberAction> {
    protected override _allowedUpdates: AllowedUpdate[] = ['my_chat_member']
    override async setup(bot: MyBot): Promise<void> {
        bot.on(
            'my_chat_member',
            async (ctx, next) => {
                const id = ctx.vars.id
                const chatId = ctx.vars.chatId
                if(!chatId) return next()

                for (const [_, action] of this._container) {
                    await action.execute({
                        id,
                        chatId,
                        ctx
                    })
                }

                return next()
            }
        )
    }
}