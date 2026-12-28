import { getExternalCoin } from '../services/externalService.js';

export async function getExternalPrice(req, res, next) {
    try {
        const coin = await getExternalCoin(req.query.query);
        res.status(200).json(coin);
    } catch (error) {
        next(error);
    }
}