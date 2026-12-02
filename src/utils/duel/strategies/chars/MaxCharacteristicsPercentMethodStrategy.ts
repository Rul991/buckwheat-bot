import { characters } from "../../../../resources/duels/characters/characters"
import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import BaseCharacteristicsPercentMethodStrategy from "./BaseCharacteristicsPercentMethodStrategy"

export default class MaxCharacteristicsPercentMethodStrategy extends BaseCharacteristicsPercentMethodStrategy {
    protected override _dataKey: string = 'chars/max'

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            [this.targetType]: target,
            boost,
        } = options
        
        const level = await target.level.get()
        const user = await target.user.require()

        const className = user.className
        const character = characters[className]
        const maxValue = character.getMaxCharacteristics(level)[this.charsKey]

        return maxValue * boost * this.coef
    }
}