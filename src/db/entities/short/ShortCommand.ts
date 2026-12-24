import { index, prop, Severity } from "@typegoose/typegoose"
import IdEntity from "../base/IdEntity"
import type { MessageEntity } from "grammy/types"

@index(
    {
        id: 1,
        command: 1
    },
    {
        unique: true
    }
)
export default class ShortCommand extends IdEntity {
    @prop()
    command: string

    @prop()
    text: string

    @prop({ allowMixed: Severity.ALLOW })
    entities?: MessageEntity[]

    constructor({
        id,
        command,
        text,
        entities
    }: Omit<ShortCommand, '_id'>) {
        super(id)
        this.command = command
        this.text = text
        this.entities = entities
    }
}