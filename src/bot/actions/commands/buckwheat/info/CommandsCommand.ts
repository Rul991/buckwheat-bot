import type { BuckwheatCommandOptions } from "../../../../../types/action-options"
import type { BuckwheatCommandExecuteResult } from "../../../../../types/results"
import CommandDescriptionUtils from "../../../../../utils/command/CommandDescriptionUtils"
import CommandUtils from "../../../../../utils/command/CommandUtils"
import StringUtils from "../../../../../utils/string/StringUtils"
import { commandsListKeyboard } from "../../../../keyboards/commands"
import BuckwheatCommand from "../../../base/BuckwheatCommand"

export default class CommandsCommand extends BuckwheatCommand {
    override aliases: string[] = [
        'кмд',
        'команда',
        'функции',
    ]
    override minimumRank: number = 0
    override name: string = 'команды'
    override filename: string = 'commands'
    override settingId: number = 12
    override needData: boolean = true

    private _getCommandName(other: string): string {
        const parts = StringUtils.splitBySpace(other, 2)

        if(CommandUtils.botNames.some(v => other.startsWith(`${v} `))) {
            return parts[1] ?? ''
        }
        else {
            return parts[0]!
        }
    }

    override async execute(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        const {
            ctx,
            other
        } = options

        if (other && other.length > 0) {
            const name = this._getCommandName(other)
            const commandDescription = CommandDescriptionUtils.getByAliasOrName(name)
            if (!commandDescription) {
                return {
                    key: 'commands/command/not-exist',
                    options: {
                        vars: {
                            name
                        }
                    }
                }
            }

            const renderedDescription = CommandDescriptionUtils.getRendered(
                ctx,
                commandDescription
            )

            const fullDescription = CommandDescriptionUtils.getFullDescription(
                ctx,
                commandDescription
            )

            return {
                key: 'commands/command/full',
                options: {
                    vars: {
                        description: {
                            ...renderedDescription,
                            fullDescription
                        }
                    }
                }
            }
        }

        return {
            key: 'commands/command/start',
            options: {
                keyboard: await commandsListKeyboard(ctx, {})
            }
        }
    }
}