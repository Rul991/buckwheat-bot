import SimpleSkillMethodStrategy from "../../strategies/number/SimpleSkillMethodStrategy"
import BaseManaMethod from "./BaseManaMethod"

export default class SimpleManaMethod extends BaseManaMethod {
    constructor(mana: number) {
        super(new SimpleSkillMethodStrategy(mana))
    }
}