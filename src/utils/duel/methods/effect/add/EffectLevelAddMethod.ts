import type { StartUp } from "../../../../../types/types"
import type Skill from "../../../skill/Skill"
import LevelSkillMethodStrategy from "../../../strategies/number/LevelSkillMethodStrategy"
import BaseEffectAddMethod from "./BaseEffectAddMethod"

export default class EffectLevelAddMethod extends BaseEffectAddMethod {
    constructor(
        skill: Skill,
        { start, up }: StartUp<number>,
        power: number = 1
    ) {
        super({
            strategy: new LevelSkillMethodStrategy(start, up),
            skill,
            power
        })
    }
}