import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import type InventoryItem from "../../../../db/entities/items/InventoryItem"
import { InventoryScrollerButtonDataSchema, type InventoryScrollerButtonData } from "../../../../protos/inventory_pb"
import type { CallbackQueryActionOptions } from "../../../../types/action-options"
import type { ScrollerButtonEditMessageOptions } from "../../../../types/options"
import type { ScrollerButtonEditMessageResult } from "../../../../types/results"
import ScrollerButton from "../scroller/ScrollerButton"
import RankUtils from "../../../../utils/db/RankUtils"
import InventoryItemService from "../../../../db/services/items/InventoryItemService"
import { InlineKeyboard } from "grammy"
import InventoryShowButton from "./InventoryShowButton"
import ItemUtils from "../../../../utils/items/ItemUtils"
import type { GrullyI18nVars } from "@grully/i18n"

type T = InventoryItem & {
    vars: GrullyI18nVars
    item: undefined
}

class InventoryScrollerButton extends ScrollerButton<T, InventoryScrollerButtonData> {
    override schema: GenMessage<InventoryScrollerButtonData> = InventoryScrollerButtonDataSchema
    override minimumRank: number = RankUtils.min
    override settingId: number = 69
    override name: string = 'invscr'
    protected override _objectsPerPage: number = 7

    protected override async _getKeyboard(options: ScrollerButtonEditMessageOptions<T, InventoryScrollerButtonData>): Promise<InlineKeyboard> {
        const {
            slicedObjects,
            page,
            ctx,
            id: userId
        } = options

        const keyboard = new InlineKeyboard()
        const bigId = BigInt(userId)

        for (const inventoryItem of slicedObjects) {
            keyboard
                .add(InventoryShowButton.button({
                    ctx,
                    data: {
                        id: bigId,
                        itemId: inventoryItem.itemId,
                        page
                    },
                    vars: {
                        item: inventoryItem.vars,
                        count: inventoryItem.count
                    },
                    key: 'items/system/full-title'
                }))
                .row()
        }

        return keyboard
    }

    protected override async _getRawObjects(options: CallbackQueryActionOptions<InventoryScrollerButtonData>): Promise<T[]> {
        const {
            chatId,
            id,
            ctx
        } = options

        const inventory = await InventoryItemService.getInventory(chatId, id)
        return inventory
            .map(v => {
                const item = ItemUtils.get(v.itemId)
                if(!item) return

                return {
                    ...v,
                    item,
                    vars: item.getVars(ctx)
                }
            })
            .filter(v => v !== undefined)
            .sort((a, b) => {
                return (b.item.rarity - a.item.rarity) ||
                    (b.vars.title.localeCompare(a.vars.title))
            })
            .map(v => {
                return {
                    ...v,
                    item: undefined
                }
            })
    }

    protected override async _editMessage(options: ScrollerButtonEditMessageOptions<T, InventoryScrollerButtonData>): Promise<ScrollerButtonEditMessageResult> {
        const { } = options
        return {
            key: 'inventory/start'
        }
    }
}

export default new InventoryScrollerButton()