import ChatUserChoices from "../../entities/choices/ChatUserChoices"
import BaseService from "../base/BaseService"

type Key = keyof ChatUserChoices
type SetOptions<K extends Key> = {
    chatId: number
    id: number,
    key: K,
    value: ChatUserChoices[K]
}

class ChatUserChoicesService extends BaseService<typeof ChatUserChoices> {
    constructor() {
        super(ChatUserChoices)
    }

    override async create(obj: ChatUserChoices): Promise<ChatUserChoices> {
        return this._repo.getOrCreate(
            {
                chatId: obj.chatId,
                id: obj.id
            },
            obj
        )
    }

    async get<K extends Key>(chatId: number, id: number, key: K): Promise<ChatUserChoices[K] | undefined> {
        const result = await this._repo.findOne(
            {
                chatId,
                id
            },
            {
                projection: {
                    [key]: 1
                },
            }
        )

        return result?.[key]
    }

    async set<K extends Key>({
        chatId,
        id,
        key,
        value
    }: SetOptions<K>): Promise<ChatUserChoices> {
        const found = await this._repo.updateOne(
            {
                chatId,
                id
            },
            {
                [key]: value
            }
        )
        if(found) {
            return found
        }

        return await this.create(
            new ChatUserChoices({
                chatId,
                id,
                [key]: value
            })
        )
    }
}

export default new ChatUserChoicesService()