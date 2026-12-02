import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import RandomUtils from "../../../math/RandomUtils"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class RandomSkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'random'
    min: number
    max: number

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            boost
        } = options

        return RandomUtils.range(
            this.min,
            this.max
        ) * boost
    }

    constructor(min: number, max: number) {
        super()
        this.min = min
        this.max = max
    }
}