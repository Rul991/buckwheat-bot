import type { ChatMemberActionOptions } from "../../../types/action-options"
import BaseAction from "./BaseAction"

export default abstract class ChatMemberAction extends BaseAction {
    override name: string = this.constructor.name
    abstract override execute(options: ChatMemberActionOptions): Promise<void>
}