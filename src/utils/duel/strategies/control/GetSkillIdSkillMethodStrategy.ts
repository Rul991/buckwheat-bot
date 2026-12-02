import SelectedSkillsService from "../../../../db/services/duel/SelectedSkillsService"
import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class GetSkillIdSkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'get-skill-id'
    static readonly notFoundSkillId = -1

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            chatId,
            target
        } = options

        const skills = await SelectedSkillsService.getSkills(
            chatId,
            target.id
        )

        return skills[0]?.id ?? GetSkillIdSkillMethodStrategy.notFoundSkillId
    }
}