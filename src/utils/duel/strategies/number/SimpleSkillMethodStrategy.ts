import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class SimpleSkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'simple'
    value: number

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            boost
        } = options

        return this.value * boost
    }

    constructor(value: number) {
        super()
        this.value = value
    }
}