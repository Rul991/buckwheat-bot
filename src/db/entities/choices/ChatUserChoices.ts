import { prop } from "@typegoose/typegoose"
import ChatIdEntity from "../base/ChatIdEntity"

type ConstructorOptions = 
    & Pick<ChatUserChoices, 'chatId' | 'id' | 'casino' | 'noteFolder'>

export default class ChatUserChoices extends ChatIdEntity {
    @prop()
    casino?: number

    @prop()
    noteFolder?: number

    constructor({
        chatId,
        id,
        casino,
        noteFolder
    }: ConstructorOptions) {
        super(chatId, id)
        this.casino = casino
        this.noteFolder = noteFolder
    }
}