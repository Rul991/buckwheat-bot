import type { MethodExecuteOptions } from "../../../../types/skill-methods"
import SkillRegistry from "../../skill/SkillRegistry"
import SkillExecutor from "../../skill/SkillExecutor"
import ControlSkillMethod from "./ControlSkillMethod"

export default class UseSkillMethod extends ControlSkillMethod {
    protected override _key: string = 'control/use-skill'

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            data: skillId,
            inUseSkillMethod,
            power
        } = options
        if(inUseSkillMethod) return

        const skill = SkillRegistry.get(skillId)
        if(!skill) return

        await SkillExecutor.execute({
            ...options,
            skill,
            inUseSkillMethod: true,
            power
        })
    }

}