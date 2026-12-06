export default class PaymentUtils {
    static getLootboxesByStars(stars: number): number {
        return Math.ceil(stars ** 1.15 * 2)
    }
}