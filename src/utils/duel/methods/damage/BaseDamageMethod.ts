import DuelistService from "../../../../db/services/duel/DuelistService"
import DuelStepService from "../../../../db/services/duel/DuelStepService"
import type { MethodPreCheckOptions, MethodExecuteOptions } from "../../../../types/skill-methods"
import SkillMethod from "../base/SkillMethod"

export default abstract class BaseDamageMethod extends SkillMethod {
    protected override _key: string = 'damage/base'
    protected override async _precheck(_options: MethodPreCheckOptions): Promise<boolean> {
        return true
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            data,
            chatId,
            target,
            caster,
        } = options

        if (data == 0) return
        await Promise.all([
            DuelistService.add({
                chatId,
                id: target.id,
                value: -data,
                key: 'hp'
            }),
            DuelStepService.addDamage(
                chatId,
                caster.id,
                data
            )
        ])
    }
}