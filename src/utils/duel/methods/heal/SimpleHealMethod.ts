import SimpleSkillMethodStrategy from "../../strategies/number/SimpleSkillMethodStrategy"
import BaseHealMethod from "./BaseHealMethod"

export default class SimpleHealMethod extends BaseHealMethod {
    constructor(hp: number) {
        super(new SimpleSkillMethodStrategy(hp))
    }
}