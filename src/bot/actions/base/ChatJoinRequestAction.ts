import type { ChatJoinRequestActionOptions } from "../../../types/action-options"
import BaseAction from "./BaseAction"

export default abstract class ChatJoinRequestAction extends BaseAction {
    override name: string = this.constructor.name
    abstract override execute(options: ChatJoinRequestActionOptions): Promise<void>
}