import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import BaseCharacteristicsPercentMethodStrategy from "./BaseCharacteristicsPercentMethodStrategy"

export default class CurrentCharacteristicsPercentMethodStrategy extends BaseCharacteristicsPercentMethodStrategy {
    protected override _dataKey: string = 'chars/current'

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            [this.targetType]: target,
            boost,
        } = options
        const duelist = await target.duelist.require()
        const currentValue = +duelist[this.charsKey]

        return currentValue * boost * this.coef
    }
}