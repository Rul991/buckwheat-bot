import type { Message } from "grammy/types"
import { MAX_NAME_LENGTH } from "../../../../../consts/lengths"
import { DESCRIPTION_PROFILE_PLACE_EMOJI } from "../../../../../consts/texts"
import type Chat from "../../../../../db/entities/chat/Chat"
import Marriage from "../../../../../db/entities/marriage/Marriage"
import AvaHistory from "../../../../../db/entities/user/AvaHistory"
import User from "../../../../../db/entities/user/User"
import ChatService from "../../../../../db/services/chat/ChatService"
import LinkedChatService from "../../../../../db/services/chat/LinkedChatService"
import LevelService from "../../../../../db/services/level/LevelService"
import MarriageService from "../../../../../db/services/marriage/MarriageService"
import MessagesService from "../../../../../db/services/message/MessagesService"
import SettingValueService from "../../../../../db/services/settings/SettingValueService"
import UserAvaService from "../../../../../db/services/user/UserAvaService"
import UserService from "../../../../../db/services/user/UserService"
import { summonEmojiPlaceSetting, summonEmojiSetting } from "../../../../../resources/settings/user"
import type { BuckwheatCommandOptions } from "../../../../../types/action-options"
import type { BotContext } from "../../../../../types/bot"
import type { MessageTextContext } from "../../../../../types/contexts"
import type { ReplyOptions } from "../../../../../types/options"
import type { BuckwheatCommandExecuteResult } from "../../../../../types/results"
import ChatMemberUtils from "../../../../../utils/bot/ChatMemberUtils"
import ContextUtils from "../../../../../utils/bot/ContextUtils"
import MessageUtils from "../../../../../utils/bot/MessageUtils"
import ClassUtils from "../../../../../utils/db/ClassUtils"
import RankUtils from "../../../../../utils/db/RankUtils"
import ExperienceUtils from "../../../../../utils/level/ExperienceUtils"
import LevelUtils from "../../../../../utils/level/LevelUtils"
import Logger from "../../../../../utils/logs/Logger"
import TimeUtils from "../../../../../utils/time/TimeUtils"
import { profileKeyboard } from "../../../../keyboards/user"
import BuckwheatCommand from "../../../base/BuckwheatCommand"

type GetUserResult =
    & {
        user?: User
    }
    & (
        | {
            type: 'id'
            value: number
        }
        | {
            type: 'name' | 'username'
            value: string
        }
    )

type ReplyMediaOptions = {
    key: string
    ava: AvaHistory
    ctx: MessageTextContext
    messageOptions: ReplyOptions
}

export default class ProfileCommand extends BuckwheatCommand {
    override aliases: string[] = ['кто', 'who', 'ху']
    override name: string = 'профиль'
    override filename: string = 'profile'
    override minimumRank: number = 0
    override isSupportReply: boolean = true
    override needData: boolean = true
    override settingId: number = 17

    private async _getUser(options: BuckwheatCommandOptions): Promise<GetUserResult> {
        const {
            chatId,
            other,
            replyFrom,
            ctx,
            id: myId
        } = options

        if (other) {
            if (other.startsWith('@')) {
                const username = other.slice(1).split(' ')[0]!
                return {
                    user: await UserService.getByUsername(chatId, username),
                    type: 'username',
                    value: `@${username}`
                }
            }

            const name = other.slice(0, MAX_NAME_LENGTH)
            return {
                user: await UserService.getByName(chatId, name),
                type: 'name',
                value: name
            }
        }

        if (!replyFrom) {
            return {
                user: await ctx.vars.user.get(),
                type: 'id',
                value: myId
            }
        }

        const id = replyFrom.id
        return {
            user: await UserService.defaultCreate(
                chatId,
                id,
                replyFrom
            ),
            type: 'id',
            value: id
        }
    }

    private async _updateCurrentAvaByProfilePhoto(ctx: BotContext, user: User): Promise<AvaHistory | undefined> {
        const id = user.id
        const chatId = user.chatId

        const fileId = await ContextUtils.getUserProfilePhoto(ctx, id)
        if (!fileId) return undefined

        const avaHistory = new AvaHistory({
            fileId
        })

        await UserAvaService.set(chatId, id, avaHistory)
        return avaHistory
    }

    private async _getAva(options: BuckwheatCommandOptions, user: User): Promise<AvaHistory | undefined> {
        const {
            ctx,
        } = options

        if (user.currentAva) {
            return user.currentAva
        }

        return await this._updateCurrentAvaByProfilePhoto(ctx, user)
    }

    private async _getLevelVars(options: BuckwheatCommandOptions, user: User) {
        const {
            ctx,
            chatId,
        } = options

        const selfUser = await ctx.vars.user.get()
        const level = user.id == selfUser?.id
            ? await ctx.vars.levelObject.get() :
            await LevelService.get(chatId, user.id)

        const currentExperience = level?.currentExperience ?? ExperienceUtils.min
        const currentLevel = LevelUtils.get(currentExperience)

        const max = LevelUtils.max
        const percents = ExperienceUtils.percents(currentExperience)

        return {
            current: currentLevel,
            max,
            percents,
        }
    }

    private async _replyMedia({
        ctx,
        key,
        ava,
        messageOptions
    }: ReplyMediaOptions): Promise<Message | undefined> {
        const fileId = ava.fileId
        const type = ava.type
        const replyOptions = {
            ...messageOptions,
            key
        }

        if (type == 'image') {
            return await MessageUtils.replyPhoto(
                ctx,
                fileId,
                replyOptions
            )
        }
        else if (type == 'video') {
            return await MessageUtils.replyVideo(
                ctx,
                fileId,
                replyOptions
            )
        }
        else if (type == 'animation') {
            return await MessageUtils.replyGif(
                ctx,
                fileId,
                replyOptions
            )
        }
    }

    private async _getLinkedChat(id: number): Promise<Chat | undefined> {
        const linkedChat = await LinkedChatService.get(id)
        const chatId = linkedChat?.linkedChat
        if (!chatId) return undefined

        return await ChatService.get(chatId)
    }

    override async execute(options: BuckwheatCommandOptions): Promise<BuckwheatCommandExecuteResult> {
        const {
            ctx,
            chatId,
        } = options

        const {
            user,
            type,
            value
        } = await this._getUser(options)
        if (!user) {
            return {
                key: 'profile/no',
                options: {
                    vars: {
                        value,
                        type
                    }
                }
            }
        }

        const id = user.id
        const ava = await this._getAva(options, user)

        const {
            rank,
            className,
        } = user

        const spawnDate = TimeUtils.getElapsed(+user.createdAt)
        const updateDate = TimeUtils.getElapsed(+user.updatedAt)

        const isLeft = await ChatMemberUtils.hasStatus(
            ctx,
            ['kicked', 'left'],
            {
                id: user.id,
                chatId: user.chatId
            }
        ) ?? true
        const linkedChat = await this._getLinkedChat(user.id)
        const summonEmoji = await SettingValueService.getValue({
            setting: summonEmojiSetting,
            id: user.id
        })
        const summonEmojiPlace = await SettingValueService.getValue({
            setting: summonEmojiPlaceSetting,
            id: user.id
        }) == DESCRIPTION_PROFILE_PLACE_EMOJI ? 'description' : 'player'

        const messages = await MessagesService.get(
            chatId,
            id,
        )

        const marriage = await MarriageService.get(chatId, user.id)
        const partnerId = marriage ?
            Marriage.getPartner(marriage, user.id) :
            undefined
        const partner = partnerId ? await UserService.get(chatId, partnerId) : undefined

        const key = 'profile/profile'
        const messageOptions: ReplyOptions = {
            vars: {
                messages: messages.count,
                spawnDate: TimeUtils.formatMillisecondsToTime(ctx, spawnDate),
                updateDate: TimeUtils.formatMillisecondsToTime(ctx, updateDate),
                rank: {
                    ...await RankUtils.getVars(ctx, chatId, rank),
                    status: RankUtils.getStatusByRank(ctx, id, rank)
                },
                level: await this._getLevelVars(options, user),
                user: {
                    ...user,
                    left: isLeft,
                    emoji: summonEmoji,
                },
                userClass: ClassUtils.getVars(ctx, className),
                linkedChat,
                family: partner ? {
                    partner,
                    date: TimeUtils.formatMillisecondsToTime(ctx, TimeUtils.getElapsed(+marriage!.createdAt))
                } : undefined,
                summonEmojiPlace
            },
            keyboard: await profileKeyboard(
                ctx,
                {
                    owner: id,
                    id: options.id
                }
            )
        }

        Logger.debug(
            'ProfileCommand.execute',
            messageOptions
        )
        if (ava && ava.fileId) {
            const media = await this._replyMedia({
                ctx,
                key,
                ava,
                messageOptions
            })
            
            if (media === undefined) {
                await UserAvaService.set(
                    chatId,
                    user.id,
                    undefined
                )
                return {
                    key,
                    options: messageOptions
                }
            }
        }
        else {
            return {
                key,
                options: messageOptions
            }
        }

        Logger.debug('ProfileCommand', { ava })
    }
}