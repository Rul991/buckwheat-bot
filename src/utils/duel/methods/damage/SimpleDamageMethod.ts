import SimpleSkillMethodStrategy from "../../strategies/number/SimpleSkillMethodStrategy"
import BaseDamageMethod from "./BaseDamageMethod"

export default class SimpleDamageMethod extends BaseDamageMethod {
    constructor(damage: number) {
        super(new SimpleSkillMethodStrategy(damage))
    }
}