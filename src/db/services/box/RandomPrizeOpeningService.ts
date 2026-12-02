import RandomPrizeOpening from "../../entities/box/RandomPrizeOpening"
import BaseService from "../base/BaseService"

class RandomPrizeOpeningService extends BaseService<typeof RandomPrizeOpening> {
    constructor() {
        super(RandomPrizeOpening)
    }

    async open(chatId: number, id: number): Promise<RandomPrizeOpening> {
        const found = await this._repo.updateOne(
            {
                chatId,
                id
            },
            {
                $inc: {
                    count: 1
                }
            },
            {
                upsert: true
            }
        )
        return found!
    }

    async getAllByChatId(chatId: number) {
        return await this._repo.find({ chatId })
    }
}

export default new RandomPrizeOpeningService()