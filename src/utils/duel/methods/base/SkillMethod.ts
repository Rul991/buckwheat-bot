import { join } from "path/posix"
import type { MethodExecuteOptions, MethodGetDataOptions, MethodGetSuccessTextOptions, MethodPreCheckOptions } from "../../../../types/skill-methods"
import { SkillAttack } from "../../../../protos/duels_pb"
import type { GrullyI18nVars } from "@grully/i18n"
import type BaseSkillMethodStrategy from "../../strategies/base/BaseSkillMethodStrategy"

export default abstract class SkillMethod {
    protected abstract _key: string
    protected abstract _precheck(options: MethodPreCheckOptions): Promise<boolean>
    protected abstract _execute(options: MethodExecuteOptions): Promise<void>

    protected _strategy: BaseSkillMethodStrategy
    protected _attackCoef = {
        fail: 0.5,
        normal: 1,
        crit: 1.5
    }

    protected async _getData(options: MethodGetDataOptions): Promise<number> {
        return await this._strategy.getData(options)
    }

    constructor(strategy: BaseSkillMethodStrategy) {
        this._strategy = strategy
    }

    async getData(options: Omit<MethodGetDataOptions, 'boost'>): Promise<number> {
        const {
            power,
            attack
        } = options
        return Math.round(
            await this._getData({
                ...options,
                boost: this.getBoost(attack, power)
            })
        )
    }

    async precheck(options: MethodPreCheckOptions): Promise<boolean> {
        return await this._precheck(options)
    }

    async execute(options: MethodExecuteOptions): Promise<void> {
        return await this._execute(options)
    }

    getBoost(attack: SkillAttack, power: number): number {
        let boost: number
        if (attack == SkillAttack.Fail) {
            boost = this._attackCoef.fail
        }
        else if (attack == SkillAttack.Crit) {
            boost = this._attackCoef.crit
        }
        else {
            boost = this._attackCoef.normal
        }

        return boost * power
    }

    getSuccessTextVars(options: MethodGetSuccessTextOptions): GrullyI18nVars {
        const {
            showType,
        } = options

        return {
            data: this._strategy.getDataText(options),
            method: this,
            showType,
            additional: this._strategy.getAdditionalText(options)
        }
    }

    getSuccessText(options: MethodGetSuccessTextOptions): string {
        const {
            ctx
        } = options

        return ctx.t(
            join('skill-methods/success', this._key),
            this.getSuccessTextVars(options)
        )
    }

    getFailText() {
        return join('skill-methods/fail', this._key)
    }

    get key(): string {
        return this._key
    }
}