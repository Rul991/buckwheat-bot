import LevelSkillMethodStrategy from "../../strategies/number/LevelSkillMethodStrategy"
import BaseMoneyMethod from "./BaseMoneyMethod"

export default class MoneyLevelMethod extends BaseMoneyMethod {
    constructor(start: number, up: number) {
        super(new LevelSkillMethodStrategy(start, up))
    }
}