import type { AdminExecuteOptions } from "../../../../../types/options"
import AdminUtils from "../../../../../utils/bot/AdminUtils"
import RankUtils from "../../../../../utils/db/RankUtils"
import AdminCommand from "./AdminCommand"

export default class MuteCommand extends AdminCommand {
    override aliases: string[] = ['замутить', 'замьютить']
    override name: string = 'мут'
    override filename: string = 'mute'
    override settingId: number = 4
    override minimumRank: number = RankUtils.moderator
    
    protected override async _execute(options: AdminExecuteOptions): Promise<boolean> {
        const {
            ctx,
            id,
            ms
        } = options

        return await AdminUtils.mute(ctx, id, ms)
    }
}