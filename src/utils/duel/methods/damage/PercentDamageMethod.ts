import CurrentCharacteristicsPercentMethodStrategy from "../../strategies/chars/CurrentCharacteristicsPercentMethodStrategy"
import BaseDamageMethod from "./BaseDamageMethod"

export default class PercentDamageMethod extends BaseDamageMethod {
    constructor(coef: number) {
        super(new CurrentCharacteristicsPercentMethodStrategy({
            coef,
            key: 'hp',
            targetType: 'target'
        }))
    }
}