import type { ChatMemberActionOptions } from "../../../types/action-options"
import ChatMemberUtils from "../../../utils/bot/ChatMemberUtils"
import Logger from "../../../utils/logs/Logger"
import ChatMemberAction from "../base/ChatMemberAction"

export default class UpdateCacheChatMemberAction extends ChatMemberAction {
    override async execute(options: ChatMemberActionOptions): Promise<void> {
        const {
            oldChatMember,
            newChatMember,
            chatId,
            id
        } = options

        Logger.debug(
            'UpdateCacheChatMemberAction.execute',
            {
                oldChatMember,
                newChatMember,
                chatId,
                id
            }
        )

        ChatMemberUtils.setChatMember({
            chatId,
            id,
            chatMember: newChatMember
        })
    }
}