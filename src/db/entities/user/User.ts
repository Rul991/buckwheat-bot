import { index, prop } from "@typegoose/typegoose"
import ChatIdEntity from "../base/ChatIdEntity"
import type { ClassTypes } from "../../../types/class"
import ClassUtils from "../../../utils/db/ClassUtils"
import RankUtils from "../../../utils/db/RankUtils"
import AvaHistory from "./AvaHistory"
import { MAX_DESCRIPTION_LENGTH, MAX_NAME_LENGTH, MIN_DESCRIPTION_LENGTH, MIN_NAME_LENGTH } from "../../../consts/lengths"
import { UNKNOWN_NAME } from "../../../consts/texts"
import { type User as GrammyUser } from "grammy/types"

@index(
    {
        chatId: 1,
        name: 1
    },
    {
        unique: true
    }
)
export default class User extends ChatIdEntity {
    static dummy(name?: string, id?: number): User {
        return new User({
            chatId: 0,
            id: id ?? 0,
            name: name ?? UNKNOWN_NAME
        })
    }

    static grammy(chatId: number, id: number, from: GrammyUser): User {
        const name = from.first_name
        const isBot = from.is_bot
        return new User({
            chatId,
            id,
            name,
            className: isBot ? 'bot' : 'unknown',
            username: from.username,
        })
    }

    @prop({ index: true, minlength: MIN_NAME_LENGTH, maxlength: MAX_NAME_LENGTH })
    name: string

    @prop({ minlength: MIN_DESCRIPTION_LENGTH, maxlength: MAX_DESCRIPTION_LENGTH })
    description: string

    @prop({
        type: String,
        enum: ClassUtils.classNames
    })
    className: ClassTypes

    @prop()
    rank: number

    @prop({ type: AvaHistory })
    currentAva?: AvaHistory

    @prop({
        type: [AvaHistory]
    })
    avaHistory: AvaHistory[]

    @prop()
    tag?: string

    @prop()
    username?: string

    @prop()
    createdAt: Date

    @prop()
    updatedAt: Date

    @prop()
    classChangedCount: number

    constructor({
        chatId,
        id,
        name,
        description = '',
        className = 'unknown',
        username,
        rank = RankUtils.min
    }: Pick<User, 'chatId' | 'id' | 'name'> & Partial<Pick<User, 'className' | 'description' | 'username' | 'rank'>>) {
        super(chatId, id)
        this.name = name
        this.description = description

        this.className = className
        this.rank = rank
        this.username = username
        this.avaHistory = []

        this.createdAt = new Date()
        this.updatedAt = this.createdAt
        this.classChangedCount = 0
    }
}