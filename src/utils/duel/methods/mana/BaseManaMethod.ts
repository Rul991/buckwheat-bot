import DuelistService from "../../../../db/services/duel/DuelistService"
import type { MethodGetDataOptions, MethodPreCheckOptions, MethodExecuteOptions } from "../../../../types/skill-methods"
import SkillMethod from "../base/SkillMethod"

export default abstract class BaseManaMethod extends SkillMethod {
    protected override _key: string = 'mana/base'
    protected override async _getData(options: MethodGetDataOptions): Promise<number> {
        const {
            boost,
            caster,
            target
        } = options
        const mana = await this._strategy.getData({
            ...options,
            boost: this._attackCoef.normal
        })

        if (mana < 0 && caster.id == target.id) {
            return Math.floor(mana)
        }

        return Math.floor(mana * boost)
    }

    protected override async _precheck(options: MethodPreCheckOptions): Promise<boolean> {
        const {
            target,
            data: needMana
        } = options
        const duelist = await target.duelist.require()
        const mana = duelist.mana

        return mana >= -needMana
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            data,
            chatId,
            target,
        } = options

        if (data == 0) return
        await DuelistService.add({
            chatId,
            id: target.id,
            value: data,
            key: 'mana'
        })
    }

}