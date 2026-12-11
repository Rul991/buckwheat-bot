import SettingValueService from "../../../db/services/settings/SettingValueService"
import UserService from "../../../db/services/user/UserService"
import { sendMessageAboutKickToChatSetting } from "../../../resources/settings/chat"
import { sendMessageAboutKickToUserSetting } from "../../../resources/settings/user"
import type { ChatMemberActionOptions } from "../../../types/action-options"
import ChatMemberUtils from "../../../utils/bot/ChatMemberUtils"
import MessageUtils from "../../../utils/bot/MessageUtils"
import ChatMemberAction from "../base/ChatMemberAction"

export default class LeftChatMemberAction extends ChatMemberAction {
    override async execute(options: ChatMemberActionOptions): Promise<void> {
        const {
            ctx,
            oldChatMember,
            newChatMember,
            chatId
        } = options
        const id = newChatMember.user.id

        const wasLeft = ChatMemberUtils.hasStatusByChatMember(
            oldChatMember,
            [
                'kicked',
                'left',
            ]
        ) ?? false
        if(wasLeft) return

        const isLeft = ChatMemberUtils.hasStatusByChatMember(
            newChatMember,
            [
                'kicked',
                'left',
            ]
        ) ?? false
        if (!isLeft) return

        const [sendMessageToUser, sendMessageToChat] = await Promise.all([
            SettingValueService.getValue({
                id,
                setting: sendMessageAboutKickToUserSetting
            }),
            SettingValueService.getValue({
                id: chatId,
                setting: sendMessageAboutKickToChatSetting
            })
        ])
        const status = newChatMember.status
        const admin = status == 'kicked' ? await ctx.vars.user.get() : undefined

        await Promise.allSettled([
            sendMessageToUser && MessageUtils.reply(
                ctx,
                'left-chat-member/message',
                {
                    vars: {
                        chat: ctx.chat,
                        status,
                        admin,
                        toDirectMessage: true
                    },
                    chatId: id
                }
            ),
            sendMessageToChat && MessageUtils.reply(
                ctx,
                'left-chat-member/message',
                {
                    vars: {
                        user: await UserService.get(chatId, id) ?? {
                            ...newChatMember.user,
                            name: newChatMember.user.first_name
                        },
                        status,
                        admin
                    }
                }
            )
        ])
    }
}