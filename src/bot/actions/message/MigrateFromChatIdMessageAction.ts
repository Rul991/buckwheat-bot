import TotalService from "../../../db/services/total/TotalService"
import type { MessageActionOptions } from "../../../types/action-options"
import MessageAction from "../base/MessageAction"

export default class MigrateFromChatIdMessageAction extends MessageAction {
    override async execute(options: MessageActionOptions): Promise<boolean | void> {
        const {
            ctx
        } = options

        const oldChatId = ctx.msg.migrate_from_chat_id
        const newChatId = ctx.msg.migrate_to_chat_id
        if (!(oldChatId && newChatId)) return

        await TotalService.migrate(
            oldChatId,
            newChatId
        )
        ctx.vars.chatId = newChatId
    }
}