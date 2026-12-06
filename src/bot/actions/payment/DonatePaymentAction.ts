import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import { DonatePaymentDataSchema, type DonatePaymentData } from "../../../protos/payment_pb"
import type { PreCheckoutQueryOptions, SuccesfulPaymentOptions } from "../../../types/action-options"
import type { PreCheckoutResult, SuccessfulPaymentResult } from "../../../types/results"
import PaymentAction from "../base/PaymentAction"
import PaymentUtils from "../../../utils/payment/PaymentUtils"
import DonateService from "../../../db/services/donate/DonateService"
import Donate from "../../../db/entities/donate/Donate"
import UserService from "../../../db/services/user/UserService"
import { lootboxItem } from "../../../resources/items/inventory"
import InventoryItemService from "../../../db/services/items/InventoryItemService"

class DonatePaymentAction extends PaymentAction<DonatePaymentData> {
    override schema: GenMessage<DonatePaymentData> = DonatePaymentDataSchema
    override name: string = 'donate'

    override async preCheckout(_options: PreCheckoutQueryOptions<DonatePaymentData>): Promise<PreCheckoutResult> {
        return {
            ok: true
        }
    }

    override async execute(options: SuccesfulPaymentOptions<DonatePaymentData>): Promise<SuccessfulPaymentResult> {
        const {
            payment,
            id,
            data,
            ctx
        } = options

        const item = lootboxItem
        const stars = payment.total_amount
        const count = PaymentUtils.getLootboxesByStars(stars)
        const chatId = Number(data.chatId)
        const user = await UserService.get(
            chatId,
            id
        )

        await Promise.all([
            InventoryItemService.add({
                chatId,
                id,
                item,
                count
            }),
            DonateService.create(
                new Donate({
                    chatId,
                    id,
                    stars
                })
            )
        ])

        return {
            key: 'donate/donate',
            options: {
                vars: {
                    stars,
                    count,
                    user,
                    item: item.getVars(ctx)
                },
                chatId
            }
        }
    }
}

export default new DonatePaymentAction()