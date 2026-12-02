import type { GenMessage } from "@bufbuild/protobuf/codegenv2"
import { DonatePaymentDataSchema, type DonatePaymentData } from "../../../protos/payment_pb"
import type { PreCheckoutQueryOptions, SuccesfulPaymentOptions } from "../../../types/action-options"
import type { PreCheckoutResult, SuccessfulPaymentResult } from "../../../types/results"
import PaymentAction from "../base/PaymentAction"
import PaymentUtils from "../../../utils/payment/PaymentUtils"
import BalanceService from "../../../db/services/money/BalanceService"
import DonateService from "../../../db/services/donate/DonateService"
import Donate from "../../../db/entities/donate/Donate"
import UserService from "../../../db/services/user/UserService"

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
            data
        } = options

        const stars = payment.total_amount
        const money = PaymentUtils.getMoneyByStars(stars)
        const chatId = Number(data.chatId)
        const user = await UserService.get(
            chatId,
            id
        )

        await Promise.all([
            BalanceService.add({
                chatId,
                id,
                money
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
                    money,
                    user
                },
                chatId
            }
        }
    }
}

export default new DonatePaymentAction()