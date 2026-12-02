import DuelStepService from "../../../../db/services/duel/DuelStepService"
import type { MethodPreCheckOptions, MethodExecuteOptions } from "../../../../types/skill-methods"
import EmptySkillMethodStrategy from "../../strategies/number/EmptySkillMethodStrategy"
import SkillMethod from "../base/SkillMethod"

export default class NextStepMethod extends SkillMethod {
    protected override _key: string = 'control/next-step'

    protected override async _precheck(_options: MethodPreCheckOptions): Promise<boolean> {
        return true
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            target,
            chatId,
            ctx
        } = options

        await DuelStepService.setNextDuelist(
            chatId,
            target.id
        )
        ctx.vars.duel.currentDuelist.update()
    }

    constructor() {
        super(new EmptySkillMethodStrategy())
    }
}