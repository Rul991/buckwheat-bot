import type { ChatMember } from "grammy/types"
import { CHAT_MEMBER_CACHE_TIME } from "../../consts/time"
import type { BotContext } from "../../types/bot"
import TtlCache from "../cache/TtlCache"
import ExceptionUtils from "../exceptions/ExceptionUtils"

type GetChatMemberOptions = {
    id?: number
    chatId?: number
}

type SetChatMemberOptions = 
    & Required<GetChatMemberOptions>
    & {
        chatMember: ChatMember
    }

export default class ChatMemberUtils {
    private static _chatMembersCache: TtlCache<string, ChatMember> = new TtlCache({
        ttl: CHAT_MEMBER_CACHE_TIME
    })

    private static _getChatMemberFromCache(key: string): ChatMember | undefined {
        return this._chatMembersCache.get(key)
    }

    private static _getCacheKey(chatId: number, userId: number): string {
        return `${chatId}:${userId}`
    }

    static setChatMember({
        chatId,
        id,
        chatMember
    }: SetChatMemberOptions): void {
        const key = this._getCacheKey(chatId, id)
        return this._chatMembersCache.set(
            key,
            chatMember
        )
    }

    static async getChatMember(ctx: BotContext, options: GetChatMemberOptions = {}): Promise<ChatMember | undefined> {
        return await ExceptionUtils.handleAsync(
            async () => {
                const userId = options.id || ctx.from?.id
                const chatId = options.chatId || ctx.chatId!
                if (!userId) throw new Error('no userId in ContextUtils.getChatMember')

                const key = this._getCacheKey(chatId, userId)
                const cachedChatMember = this._getChatMemberFromCache(key)
                if (cachedChatMember) {
                    return cachedChatMember
                }

                return await this._chatMembersCache.getOrSet(
                    key,
                    async () => {
                        if (!options.chatId) {
                            return await ctx.getChatMember(userId)
                        }
                        return await ctx.api.getChatMember(options.chatId, userId)
                    }
                )
            }
        )
    }

    static hasStatusByChatMember(chatMember: ChatMember | undefined, statuses: ChatMember['status'][]): boolean | undefined {
        if (!chatMember) return undefined
        if (!statuses.length) return true

        for (const status of statuses) {
            if (status == chatMember.status) {
                return true
            }
        }

        return false
    }

    static async hasStatus(ctx: BotContext, statuses: ChatMember['status'][], options?: GetChatMemberOptions): Promise<boolean | undefined> {
        if (!statuses.length) return true

        const chatMember = await this.getChatMember(ctx, options)
        return this.hasStatusByChatMember(chatMember, statuses)
    }
}