import LowHpCoefficientSkillMethodStrategy from "../../strategies/health/LowHpCoefficientSkillMethodStrategy"
import BaseDamageMethod from "./BaseDamageMethod"

export default class InstantKillDamageMethod extends BaseDamageMethod {
    constructor(coef: number) {
        super(new LowHpCoefficientSkillMethodStrategy(coef))
    }
}