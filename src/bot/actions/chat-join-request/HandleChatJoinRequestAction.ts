import { DO_NOTHING_JOIN_REQUEST_SYMBOL, AUTO_ALLOW_JOIN_REQUEST_SYMBOL } from "../../../consts/texts"
import SettingValueService from "../../../db/services/settings/SettingValueService"
import { autoJoinSetting } from "../../../resources/settings/chat"
import type { ChatJoinRequestActionOptions } from "../../../types/action-options"
import ContextUtils from "../../../utils/bot/ContextUtils"
import MessageUtils from "../../../utils/bot/MessageUtils"
import { startJoinRequestKeyboard } from "../../keyboards/chat-join-request"
import ChatJoinRequestAction from "../base/ChatJoinRequestAction"

export default class HandleChatJoinRequestAction extends ChatJoinRequestAction {
    override async execute(options: ChatJoinRequestActionOptions): Promise<void> {
        const {
            chatId,
            id,
            ctx
        } = options

        const settingValue = await SettingValueService.get({
            id: chatId,
            setting: autoJoinSetting
        })

        const autoJoinValue = settingValue.value
        if (autoJoinValue == DO_NOTHING_JOIN_REQUEST_SYMBOL) return
        else if (autoJoinValue == AUTO_ALLOW_JOIN_REQUEST_SYMBOL) {
            await ContextUtils.approveChatJoinRequest(ctx, id)
            return
        }

        await MessageUtils.reply(
            ctx,
            'chat-join-request/message',
            {
                vars: {
                    user: {
                        id,
                        name: ctx.from.first_name,
                        username: ctx.from.username
                    }
                },
                keyboard: await startJoinRequestKeyboard(ctx, { id })
            }
        )
    }
}