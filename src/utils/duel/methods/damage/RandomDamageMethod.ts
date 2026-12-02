import RandomSkillMethodStrategy from "../../strategies/number/RandomSkillMethodStrategy"
import BaseDamageMethod from "./BaseDamageMethod"

export default class RandomDamageMethod extends BaseDamageMethod {
    constructor(min: number, max: number) {
        super(new RandomSkillMethodStrategy(min, max))
    }
}