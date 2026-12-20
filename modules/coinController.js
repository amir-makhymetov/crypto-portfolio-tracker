import * as coinService from '../services/coinService.js';

// GET /api/coins
export async function getAll(req, res) {
    const result = await coinService.getAllCoins(req.query);

    res.status(200).json(result);
}

// GET /api/coins/:id
export async function getById(req, res) {
    const coin = await coinService.getCoinById(req.params.id);

    res.status(200).json(coin);
}

// POST /api/coins
export async function create(req, res) {
    const coin = await coinService.createCoin(req.body);

    res.status(201).json(coin);
}

// PUT /api/coins/:id
export async function update(req, res) {
    const coin = await coinService.updateCoin(
        req.params.id,
        req.body
    );

    res.status(200).json(coin);
}

// PATCH /api/coins/:id
export async function patch(req, res) {
    const coin = await coinService.patchCoin(
        req.params.id,
        req.body
    );

    res.status(200).json(coin);
}

// DELETE /api/coins/:id
export async function remove(req, res) {
    await coinService.deleteCoin(req.params.id);

    res.status(204).end();
}

// GET /api/coins/stats
export async function getStats(req, res) {
    const stats = await coinService.getStats();

    res.status(200).json(stats);
}