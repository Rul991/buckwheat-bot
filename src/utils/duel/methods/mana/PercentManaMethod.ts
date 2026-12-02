import MaxCharacteristicsPercentMethodStrategy from "../../strategies/chars/MaxCharacteristicsPercentMethodStrategy"
import BaseManaMethod from "./BaseManaMethod"

export default class PercentManaMethod extends BaseManaMethod {
    constructor(coef: number) {
        super(new MaxCharacteristicsPercentMethodStrategy({
            coef,
            key: 'mana',
            targetType: 'target'
        }))
    }
}