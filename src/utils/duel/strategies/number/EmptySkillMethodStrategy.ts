import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class EmptySkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'empty'
    override async getData(_options: MethodGetDataOptions): Promise<number> {
        return 0
    }
}