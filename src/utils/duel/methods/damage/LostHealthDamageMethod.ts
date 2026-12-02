import LostHealthSkillMethodStrategy from "../../strategies/health/LostHealthSkillMethodStrategy"
import BaseDamageMethod from "./BaseDamageMethod"

export default class LostHealthDamageMethod extends BaseDamageMethod {
    constructor(damage: number) {
        super(new LostHealthSkillMethodStrategy(damage))
    }
}