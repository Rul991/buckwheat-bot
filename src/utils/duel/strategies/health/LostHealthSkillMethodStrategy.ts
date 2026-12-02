import { characters } from "../../../../resources/duels/characters/characters"
import type { MethodGetDataOptions } from "../../../../types/skill-methods"
import BaseSkillMethodStrategy from "../base/BaseSkillMethodStrategy"

export default class LostHealthSkillMethodStrategy extends BaseSkillMethodStrategy {
    protected override _dataKey: string = 'lost-health'
    protected override _additionalKey: string | undefined = ''
    value: number

    override async getData(options: MethodGetDataOptions): Promise<number> {
        const {
            caster,
        } = options

        const duelist = await caster.duelist.require()
        const user = await caster.user.require()
        const level = await caster.level.require()

        const currentHp = duelist.hp
        const maxHp = characters[user.className].getHealth(level)

        return this.value * (2 - currentHp / maxHp)
    }

    constructor(value: number) {
        super()
        this.value = value
    }
}