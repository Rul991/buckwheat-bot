import ChatService from "../../../db/services/chat/ChatService"
import type { MessageActionOptions } from "../../../types/action-options"
import type { ChatTypes } from "../../../types/unions"
import MessageAction from "../base/MessageAction"

export default class NewChatTitleMessageAction extends MessageAction {
    override chatTypes: ChatTypes[] = ['chat']
    override async execute(options: MessageActionOptions): Promise<boolean | void> {
        const {
            ctx,
            chatId
        } = options

        const newChatTitle = ctx.msg.new_chat_title
        if (!chatId || !newChatTitle) return

        const newChat = await ChatService.update(
            chatId,
            {
                title: newChatTitle
            }
        )
        if (newChat) {
            ctx.vars.chat.set(newChat)
        }
    }
}