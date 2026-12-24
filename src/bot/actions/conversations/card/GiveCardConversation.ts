import { Conversation } from "@grammyjs/conversations"
import type { Context } from "grammy"
import type { BotContext } from "../../../../types/bot"
import ConversationAction from "../../base/ConversationAction"
import type UserCard from "../../../../db/entities/card/UserCard"
import type Card from "../../../../db/entities/card/Card"
import ConversationUtils from "../../../../utils/conversation/ConversationUtils"
import UserCardService from "../../../../db/services/card/UserCardService"
import MathUtils from "../../../../utils/math/MathUtils"
import StringUtils from "../../../../utils/string/StringUtils"
import UserService from "../../../../db/services/user/UserService"

type T = [
    UserCard,
    Card,
]

class GiveCardConversation extends ConversationAction<T> {
    override name: string = 'give-card'

    protected override async _execute(convo: Conversation<BotContext, Context>, ctx: Context, ...[userCard, card]: T): Promise<unknown> {
        const needId = ctx.from!.id
        const min = 0
        const max = userCard.count

        const msg = await ConversationUtils.getMessage({
            conversation: convo,
            key: 'card/conversation/give/count',
            needId,
            lazyKeys: ['user'],
            vars: {
                card,
                min,
                max
            },
            max
        })

        if(!msg.reply_to_message) {
            return await ConversationUtils.replyInConversation(
                convo,
                'card/conversation/give/stop',
                {
                    lazyKeys: ['user']
                }
            )
        }
        const target = msg.reply_to_message.from?.id ?? needId

        const count = MathUtils.clamp(
            StringUtils.getNumberFromString(msg.text),
            min,
            max
        )

        await convo.external(
            async ctx => {
                const owner = needId
                const chatId = ctx.vars.chatId!

                await UserCardService.gift({
                    chatId,
                    owner,
                    target,
                    cardId: card.id,
                    count
                })
            }
        )

        await ConversationUtils.replyInConversation(
            convo,
            'card/conversation/give/done',
            async ctx => {
                const chatId = ctx.vars.chatId!
                return ({
                    vars: {
                        owner: await ctx.vars.user.get(),
                        target: await UserService.get(chatId, target),
                        card,
                        count
                    }
                })
            }
        )
    }
}

export default new GiveCardConversation()