import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import { type GiveCardButtonData, GiveCardButtonDataSchema } from "../../../../protos/card_pb"
import type { CallbackQueryActionOptions } from "../../../../types/action-options"
import type { CallbackQueryExecuteResult } from "../../../../types/results"
import RankUtils from "../../../../utils/db/RankUtils"
import CallbackQueryAction from "../../base/CallbackQueryAction"
import UserCardService from "../../../../db/services/card/UserCardService"
import CardService from "../../../../db/services/card/CardService"
import GiveCardConversation from "../../conversations/card/GiveCardConversation"

class GiveCardButton extends CallbackQueryAction<GiveCardButtonData> {
    override schema: GenMessage<GiveCardButtonData> = GiveCardButtonDataSchema
    override defaultTextKey: string = 'card/button/give'
    override minimumRank: number = RankUtils.min
    override settingId: number = 198
    override name: string = 'givcrd'

    protected override async _getId(options: CallbackQueryActionOptions<GiveCardButtonData>): Promise<number | number[] | undefined> {
        return Number(options.data.id)
    }

    protected override async _execute(options: CallbackQueryActionOptions<GiveCardButtonData>): Promise<CallbackQueryExecuteResult> {
        const {
            chatId,
            id,
            data,
            ctx
        } = options

        const {
            cardId
        } = data

        const card = await CardService.get(cardId)
        if (!card) {
            return {
                key: 'card/message/not-exist'
            }
        }

        const userCard = await UserCardService.get({
            chatId,
            id,
            card: cardId
        })
        if(!userCard || userCard.count <= 0) {
            return {
                key: 'card/message/reason/low-count'
            }
        }

        await GiveCardConversation.enter(
            ctx,
            userCard,
            card
        )
    }
}

export default new GiveCardButton()
