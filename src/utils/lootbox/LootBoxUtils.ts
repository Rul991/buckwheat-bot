import InventoryItemService from "../../db/services/items/InventoryItemService"
import type { GetRandomItemResult, ItemCallbackOptions } from "../../types/items"
import MessageUtils from "../bot/MessageUtils"
import ArrayUtils from "../math/ArrayUtils"

export default class LootBoxUtils {
    static async use(options: ItemCallbackOptions) {
        const {
            chatId,
            id,
            ctx,
            count
        } = options

        const user = await ctx.vars.user.get()
        const itemResults: Map<number, Required<GetRandomItemResult>> = new Map()

        for (const _ of ArrayUtils.range(1, count)) {
            const result = await InventoryItemService.getRandomItem({
                chatId,
                id,
                type: 'lootbox',
                checkRemainingCount: false
            })
            const { item, count } = result

            if (item && count > 0) {
                const itemResult = itemResults.getOrInsert(
                    item.id,
                    { item, count: 0 }
                )
                itemResult.count += count
            }
        }

        const remainingCounts = await InventoryItemService.getRemainingCounts({
            chatId,
            id,
            items: itemResults.values()
                .map(v => v.item)
                .toArray()
        })

        for (const [itemId, remainingCount] of remainingCounts) {
            const itemResult = itemResults.get(itemId)
            if(!itemResult) continue

            itemResult.count = Math.min(
                itemResult.count,
                remainingCount
            )
        }

        const itemResultsArray = itemResults.values()
            .toArray()
            .filter(v => v.count > 0)
            .sort((a, b) => b.count - a.count)

        await InventoryItemService.addMany({
            chatId,
            id,
            items: itemResultsArray
        })

        await MessageUtils.reply(
            ctx,
            'lootbox/opened',
            {
                vars: {
                    user,
                    itemResults: itemResultsArray
                        .map(
                            v => {
                                return {
                                    count: v.count,
                                    item: v.item?.getVars(ctx)
                                }
                            }
                        ),
                    count
                }
            }
        )
    }
}