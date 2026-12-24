import type { BuckwheatCommandOptions } from "../../../../../types/action-options"
import type { BuckwheatCommandExecuteResult } from "../../../../../types/results"
import RankUtils from "../../../../../utils/db/RankUtils"
import BuckwheatCommand from "../../../base/BuckwheatCommand"

export default class NothingCommand extends BuckwheatCommand {
    override aliases: string[] = []
    override filename: string = 'nothing'
    override minimumRank: number = RankUtils.min
    override settingId: number = 197
    override name: string = 'ничего'
    
    override async execute(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        const {

        } = options
    }
}