import { MIN_SHIELD, DEAD_HEALTH } from "../../../consts/number"
import type { BotContext } from "../../../types/bot"
import type Item from "../../../utils/items/Item"
import RandomUtils from "../../../utils/math/RandomUtils"
import Duelist from "../../entities/duel/Duelist"
import BaseService from "../base/BaseService"
import DuelistService from "../duel/DuelistService"
import InventoryItemService from "../items/InventoryItemService"

type CanGunOptions = 
    & Pick<GunOptions, 'chatId' | 'owner' | 'item'>

type GunOptions =
    & {
        owner: number
        target: number
        ctx: BotContext
        chatId: number
        item: Item
    }

type GunResult =
    | {
        ok: true
        damage: number
        shieldDestroyed: boolean
        isDead: boolean
    }
    | {
        ok: false
        reason: string
    }

class GunService extends BaseService<typeof Duelist> {
    constructor() {
        super(Duelist)
    }

    async gun({
        chatId,
        owner,
        target,
        item,
        ctx
    }: GunOptions): Promise<GunResult> {
        if (!item.gun) {
            return {
                ok: false,
                reason: 'not-gun'
            }
        }

        const itemUseResult = await InventoryItemService.use({
            chatId,
            id: owner,
            item: item.gun.ammo,
            ctx,
            isUseCallback: false
        })

        if (!itemUseResult.ok) {
            return {
                ok: false,
                reason: 'no-ammo'
            }
        }

        const [min, max] = item.gun.damage
        const damage = RandomUtils.range(min, max)

        const duelist = await DuelistService.get(
            chatId,
            target
        )

        const newRawShield = duelist.shield - damage
        const newShield = Math.max(MIN_SHIELD, newRawShield)
        const shieldDestroyed = newRawShield < MIN_SHIELD
        const newHp = duelist.hp + Math.min(MIN_SHIELD, newRawShield)

        await this._repo.updateOne(
            {
                chatId,
                id: target,
            },
            {
                hp: newHp,
                shield: newShield
            }
        )

        return {
            ok: true,
            damage,
            shieldDestroyed,
            isDead: shieldDestroyed && ctx.me.id != target && newHp <= DEAD_HEALTH
        }
    }

    async canGun({
        chatId,
        owner,
        item,
    }: CanGunOptions): Promise<string | undefined> {
        if (!item.gun) {
            return 'not-gun'
        }

        const hasAmmo = await InventoryItemService.hasByUser({
            chatId,
            id: owner,
            item: item.gun.ammo,
        })

        if (!hasAmmo) {
            return 'no-ammo'
        }

        return undefined
    }
}

export default new GunService()