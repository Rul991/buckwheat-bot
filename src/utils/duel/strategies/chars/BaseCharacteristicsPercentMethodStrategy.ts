import type { BaseCharacteristicsPercentMethodStrategyOptions, BaseCharacteristicsPercentMethodStrategyOptionsKey, SkillMethodTargetType } from "../../../../types/skill-methods"
import MathUtils from "../../../math/MathUtils"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default abstract class BaseCharacteristicsPercentMethodStrategy extends BaseSkillMethodStrategy {
    charsKey: BaseCharacteristicsPercentMethodStrategyOptionsKey
    coef: number
    targetType: SkillMethodTargetType

    constructor({ 
        coef, 
        targetType,
        key
    }: BaseCharacteristicsPercentMethodStrategyOptions) {
        super()
        this.coef = MathUtils.clampCoef(coef)
        this.targetType = targetType
        this.charsKey = key
    }
}