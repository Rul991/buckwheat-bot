import type Skill from "../../../skill/Skill"
import SimpleSkillMethodStrategy from "../../../strategies/number/SimpleSkillMethodStrategy"
import BaseEffectAddMethod from "./BaseEffectAddMethod"

export default class SimpleEffectAddMethod extends BaseEffectAddMethod {
    steps: number

    constructor(
        skill: Skill,
        steps: number,
        power: number = 1
    ) {
        super({
            strategy: new SimpleSkillMethodStrategy(steps),
            skill,
            power
        })
        this.steps = steps
    }
}