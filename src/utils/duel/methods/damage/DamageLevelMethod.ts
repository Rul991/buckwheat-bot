import LevelSkillMethodStrategy from "../../strategies/number/LevelSkillMethodStrategy"
import BaseDamageMethod from "./BaseDamageMethod"

export default class DamageLevelMethod extends BaseDamageMethod {
    constructor(start: number, up: number) {
        super(new LevelSkillMethodStrategy(start, up))
    }
}