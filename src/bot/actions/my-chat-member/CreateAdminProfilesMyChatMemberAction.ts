import UserService from "../../../db/services/user/UserService"
import type { MyChatMemberActionOptions } from "../../../types/action-options"
import ChatMemberUtils from "../../../utils/bot/ChatMemberUtils"
import ContextUtils from "../../../utils/bot/ContextUtils"
import MyChatMemberAction from "../base/MyChatMemberAction"

export default class CreateAdminProfilesMyChatMemberAction extends MyChatMemberAction {
    override async execute(options: MyChatMemberActionOptions): Promise<void> {
        const {
            ctx,
            chatId,
        } = options

        const {
            new_chat_member: newChatMember,
            old_chat_member: oldChatMember
        } = ctx.myChatMember

        const wasLeft = ChatMemberUtils.hasStatusByChatMember(
            oldChatMember,
            [
                'kicked',
                'left'
            ]
        ) ?? false
        if (!wasLeft) return

        const isMember = ChatMemberUtils.hasStatusByChatMember(
            newChatMember,
            [
                'administrator',
                'member'
            ]
        )
        if (!isMember) return

        const admins = await ContextUtils.getAdministrators(
            ctx,
            chatId
        )

        const bot = ctx.me
        const botId = bot.id

        await Promise.all([
            ...admins.map(async admin => {
                const user = admin.user
                const id = user.id

                return await UserService.defaultCreate(
                    chatId,
                    id,
                    user
                )
            }),
            UserService.defaultCreate(
                chatId,
                botId,
                bot
            )
        ])
    }
}