import type { GrullyI18nVars } from "@grully/i18n"
import type { MethodGetSuccessTextOptions, MethodPreCheckOptions } from "../../../../types/skill-methods"
import SkillRegistry from "../../skill/SkillRegistry"
import GetSkillIdSkillMethodStrategy from "../../strategies/control/GetSkillIdSkillMethodStrategy"
import SkillMethod from "../base/SkillMethod"

export default abstract class ControlSkillMethod extends SkillMethod {
    constructor() {
        super(new GetSkillIdSkillMethodStrategy())
    }

    protected override async _precheck(options: MethodPreCheckOptions): Promise<boolean> {
        const {
            data,
        } = options

        return data != GetSkillIdSkillMethodStrategy.notFoundSkillId
    }

    override getSuccessTextVars(options: MethodGetSuccessTextOptions): GrullyI18nVars {
        const {
            data,
            ctx
        } = options
        const skill = SkillRegistry.get(data)

        return {
            ...super.getSuccessTextVars(options),
            skill: skill?.getTitle(ctx)
        }
    }
}