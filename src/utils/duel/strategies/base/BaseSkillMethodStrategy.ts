import type { GrullyI18nVars } from "@grully/i18n"
import type { MethodGetDataOptions, MethodGetSuccessTextOptions } from "../../../../types/skill-methods"

export default abstract class BaseSkillMethodStrategy {
    protected _additionalKey: string | undefined = undefined
    protected abstract _dataKey: string

    abstract getData(options: MethodGetDataOptions): Promise<number>

    protected _getTextVars(options: MethodGetSuccessTextOptions): GrullyI18nVars {
        const {
            showType,
            data
        } = options

        return {
            showType,
            data,
            strategy: this
        }
    }

    getDataText(options: MethodGetSuccessTextOptions): string {
        const {
            ctx,
        } = options

        return ctx.t(
            `skill-strategies/${this._dataKey}/data`,
            this._getTextVars(options)
        )
    }

    getAdditionalText(options: MethodGetSuccessTextOptions): string | undefined {
        const {
            ctx,
        } = options
        return this._additionalKey !== undefined ?
            ctx.t(
                `skill-strategies/${this._additionalKey || this._dataKey}/additional`,
                this._getTextVars(options)
            ) :
            undefined
    }
}