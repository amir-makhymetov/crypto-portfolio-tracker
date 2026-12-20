import * as coinService from '../services/coinService.js';

// GET /api/coins
export async function getAll(req, res) {
    const result = await coinService.getAllCoins(req.query);

    res.status(200).json(result);
}

// GET /api/coins/:id
export async function getById(req, res) {
    const id = req.params.id;

    const coin = await coinService.getCoinById(id);

    res.status(200).json(coin);
}

// POST /api/coins
export async function create(req, res) {
    const data = req.body;

    const coin = await coinService.createCoin(data);

    res.status(201).json(coin);
}

// PUT /api/coins/:id
export async function update(req, res) {
    const id = req.params.id;
    const data = req.body;

    const coin = await coinService.updateCoin(id, data);

    res.status(200).json(coin);
}

// PATCH /api/coins/:id
export async function patch(req, res) {
    const id = req.params.id;
    const data = req.body;

    const coin = await coinService.patchCoin(id, data);

    res.status(200).json(coin);
}

// DELETE /api/coins/:id
export async function remove(req, res) {
    const id = req.params.id;

    await coinService.deleteCoin(id);

    res.status(204).end();
}

// GET /api/coins/stats
export async function getStats(req, res) {
    const stats = await coinService.getStats();

    res.status(200).json(stats);
}