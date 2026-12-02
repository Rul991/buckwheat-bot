import SelectedSkillsService from "../../../../db/services/duel/SelectedSkillsService"
import type { MethodExecuteOptions } from "../../../../types/skill-methods"
import SkillRegistry from "../../skill/SkillRegistry"
import ControlSkillMethod from "./ControlSkillMethod"

export default class RemoveSkillMethod extends ControlSkillMethod {
    protected override _key: string = 'control/remove-skill'
    
    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            data: skillId,
            target,
            chatId
        } = options

        const skill = SkillRegistry.get(skillId)
        if(!skill) return

        await SelectedSkillsService.remove({
            chatId,
            id: target.id,
            skill
        })
    }
}