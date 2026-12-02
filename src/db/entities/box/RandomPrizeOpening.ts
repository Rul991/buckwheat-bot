import { prop } from "@typegoose/typegoose"
import ChatIdEntity from "../base/ChatIdEntity"

export default class RandomPrizeOpening extends ChatIdEntity {
    @prop()
    count: number

    constructor({
        chatId,
        id,
        count
    }: RandomPrizeOpening) {
        super(chatId, id)
        this.count = count
    }
}