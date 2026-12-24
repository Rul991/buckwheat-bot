import type { GrullyI18nVars } from "@grully/i18n"
import InventoryItemService from "../../../../db/services/items/InventoryItemService"
import type { MethodExecuteOptions, MethodGetSuccessTextOptions, MethodPreCheckOptions } from "../../../../types/skill-methods"
import type Item from "../../../items/Item"
import EmptySkillMethodStrategy from "../../strategies/number/EmptySkillMethodStrategy"
import SkillMethod from "../base/SkillMethod"

export default class ItemUseMethod extends SkillMethod {
    protected override _key: string = 'item/use'
    protected _item: () => Item

    protected override async _precheck(options: MethodPreCheckOptions): Promise<boolean> {
        const {
            chatId,
            target
        } = options

        const result = await InventoryItemService.canUse({
            chatId,
            id: target.id,
            item: this.item
        })
        return result.ok
    }

    override getSuccessTextVars(options: MethodGetSuccessTextOptions): GrullyI18nVars {
        const { ctx } = options
        return {
            ...super.getSuccessTextVars(options),
            item: this._item().getVars(ctx)
        }
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            chatId,
            target,
            ctx
        } = options

        await InventoryItemService.use({
            chatId,
            id: target.id,
            item: this.item,
            ctx
        })
    }

    constructor(item: () => Item) {
        super(new EmptySkillMethodStrategy())
        this._item = item
    }

    get item(): Item {
        return this._item()
    }
}