import SimpleSkillMethodStrategy from "../../strategies/number/SimpleSkillMethodStrategy"
import BaseMoneyMethod from "./BaseMoneyMethod"

export default class SimpleMoneyMethod extends BaseMoneyMethod {
    constructor(money: number) {
        super(new SimpleSkillMethodStrategy(money))
    }
}