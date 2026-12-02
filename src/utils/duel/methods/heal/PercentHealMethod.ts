import MaxCharacteristicsPercentMethodStrategy from "../../strategies/chars/MaxCharacteristicsPercentMethodStrategy"
import BaseHealMethod from "./BaseHealMethod"

export default class PercentHealMethod extends BaseHealMethod {
    constructor(coef: number) {
        super(new MaxCharacteristicsPercentMethodStrategy({
            coef,
            key: 'hp',
            targetType: 'target'
        }))
    }
}