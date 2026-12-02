import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import type { StartUp } from "../../../../types/types"
import CharacteristicsUtils from "../../chars/CharacteristicsUtils"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class LevelSkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'level'
    value: StartUp<number>

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            boost,
            caster
        } = options
        const level = await caster.level.get()

        return CharacteristicsUtils.calcStartUp(
            level,
            this.value
        ) * boost
    }

    constructor(start: number, up: number) {
        super()
        this.value = {
            start,
            up
        }
    }
}