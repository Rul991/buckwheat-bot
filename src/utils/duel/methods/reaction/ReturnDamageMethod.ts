import DuelistService from "../../../../db/services/duel/DuelistService"
import type { MethodPreCheckOptions, MethodExecuteOptions } from "../../../../types/skill-methods"
import ReturnDamageSkillMethodStrategy from "../../strategies/control/ReturnDamageSkillMethodStrategy"
import SkillMethod from "../base/SkillMethod"

export default class ReturnDamageMethod extends SkillMethod {
    protected override _key: string = 'reaction/return-damage'

    protected override async _precheck(_options: MethodPreCheckOptions): Promise<boolean> {
        return true
    }

    protected override async _execute(options: MethodExecuteOptions): Promise<void> {
        const {
            data,
            chatId,
            target
        } = options

        if (data == 0) return
        await DuelistService.add({
            chatId,
            id: target.id,
            key: 'hp',
            value: -data
        })
    }

    constructor(coef: number) {
        super(new ReturnDamageSkillMethodStrategy(coef))
    }
}