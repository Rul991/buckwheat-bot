import DuelStepService from "../../../../db/services/duel/DuelStepService"
import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import MathUtils from "../../../math/MathUtils"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class ReturnDamageSkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'return-damage'
    coef: number
    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            chatId,
            target,
            boost
        } = options

        const step = await DuelStepService.getLastByDuelist(
            chatId,
            target.id
        )
        const damage = step?.damage ?? 0
        return Math.floor(damage * boost * this.coef)
    }

    constructor(coef: number) {
        super()
        this.coef = MathUtils.clampCoef(coef)
    }
}