import type { MyChatMemberActionOptions } from "../../../types/action-options"
import BaseAction from "./BaseAction"

export default abstract class MyChatMemberAction extends BaseAction {
    name: string = this.constructor.name
    abstract override execute(options: MyChatMemberActionOptions): Promise<void>
}