import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import { InlineKeyboard } from "grammy"
import { type LinkScrollerButtonData, LinkScrollerButtonDataSchema } from "../../../../protos/link_pb"
import type { CallbackQueryActionOptions } from "../../../../types/action-options"
import type { ScrollerButtonEditMessageOptions } from "../../../../types/options"
import type { ScrollerButtonEditMessageResult } from "../../../../types/results"
import RankUtils from "../../../../utils/db/RankUtils"
import ScrollerButton from "../scroller/ScrollerButton"
import LinkedChatService from "../../../../db/services/chat/LinkedChatService"
import ChatService from "../../../../db/services/chat/ChatService"
import type Chat from "../../../../db/entities/chat/Chat"
import LinkButton from "./LinkButton"

type T = Chat | undefined

class LinkScrollerButton extends ScrollerButton<T, LinkScrollerButtonData> {
    override schema: GenMessage<LinkScrollerButtonData> = LinkScrollerButtonDataSchema
    override minimumRank: number = RankUtils.min
    override settingId: number = 112
    override name: string = 'links'

    protected override _isNeedCache: boolean = true
    protected override _objectsPerPage: number = 5
    
    protected override async _getRawObjects(options: CallbackQueryActionOptions<LinkScrollerButtonData>): Promise<T[]> {
        const {
            id
        } = options

        const linkedChat = await LinkedChatService.get(id)
        const linkedChats = linkedChat?.linkedChats ?? []
        const chats = await ChatService.getByIds(linkedChats)
        
        return linkedChats.map(v => {
            return chats.get(v)
        })
    }

    protected override async _getKeyboard(options: ScrollerButtonEditMessageOptions<T, LinkScrollerButtonData>): Promise<InlineKeyboard> {
        const keyboard = new InlineKeyboard()
        const {
            slicedObjects: chats,
            ctx,
            id,
            page
        } = options
        const bigId = BigInt(id)

        chats.forEach((chat, index) => {
            if(!chat) return
            keyboard.add(
                LinkButton.button({
                    ctx,
                    data: {
                        id: bigId,
                        index: this._getStartIndex(page) + index
                    },
                    vars: {
                        chat
                    }
                })
            )
        })

        return keyboard.toFlowed(1)
    }

    protected override async _editMessage(_options: ScrollerButtonEditMessageOptions<T, LinkScrollerButtonData>): Promise<ScrollerButtonEditMessageResult> {
        return {
            key: 'link/private'
        }
    }
}

export default new LinkScrollerButton()