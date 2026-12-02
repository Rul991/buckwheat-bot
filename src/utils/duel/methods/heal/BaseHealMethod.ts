import DuelistService from "../../../../db/services/duel/DuelistService"
import type { MethodPreCheckOptions, MethodExecuteOptions } from "../../../../types/skill-methods"
import SkillMethod from "../base/SkillMethod"

export default abstract class BaseHealMethod extends SkillMethod {
    protected override _key: string = 'heal/base'
    protected override async _precheck(_options: MethodPreCheckOptions): Promise<boolean> {
        return true
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            data,
            chatId,
            target,
        } = options

        if (data == 0) return
        await DuelistService.add({
            chatId,
            id: target.id,
            value: data,
            key: 'hp'
        })
    }

}