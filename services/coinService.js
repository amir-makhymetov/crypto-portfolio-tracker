import * as coinRepository from '../repositories/coinRepository.js';
import {
    BadRequestError,
    NotFoundError,
    ConflictError
} from '../errors/appErrors.js';

// Service layer: business logic only.
// No req/res here and no direct file access (that is the repository's job).

const COIN_FIELDS = [
    'name', 'symbol', 'category',
    'price', 'purchasePrice', 'quantity', 'isActive'
];

const SORT_FIELDS = ['name', 'symbol', 'category', 'price', 'quantity'];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/* ---------- helpers ---------- */

// Keep only known coin fields, trim strings, symbol in upper case.
// This also protects the ID: it is never copied from user data.
function pickFields(data) {
    const source = data ?? {};
    const result = {};

    for (const field of COIN_FIELDS) {
        if (source[field] !== undefined) {
            result[field] = typeof source[field] === 'string'
                ? source[field].trim()
                : source[field];
        }
    }

    if (typeof result.symbol === 'string') {
        result.symbol = result.symbol.toUpperCase();
    }

    return result;
}

function assertComplete(coin) {
    const missing = COIN_FIELDS.filter(field => coin[field] === undefined);

    if (missing.length > 0) {
        throw new BadRequestError(`Missing required fields: ${missing.join(', ')}`);
    }
}

// A symbol and a name must be unique in the portfolio (409 Conflict)
async function assertUnique(coin, ignoreId = null) {
    const coins = await coinRepository.findAll();

    for (const existing of coins) {
        if (ignoreId !== null && String(existing.id) === String(ignoreId)) {
            continue;
        }

        if (existing.symbol.toUpperCase() === coin.symbol.toUpperCase()) {
            throw new ConflictError(`Coin with symbol ${coin.symbol} already exists`);
        }

        if (existing.name.toLowerCase() === coin.name.toLowerCase()) {
            throw new ConflictError(`Coin with name "${coin.name}" already exists`);
        }
    }
}

function round(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

/* ---------- query parsing for getAllCoins ---------- */

function readParam(query, key) {
    const value = query[key];

    if (value === undefined) {
        return undefined;
    }

    if (typeof value !== 'string') {
        throw new BadRequestError(`Query parameter "${key}" must be a single value`);
    }

    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
}

function readInteger(raw, name, fallback, max) {
    if (raw === undefined) {
        return fallback;
    }

    if (!/^\d+$/.test(raw) || Number(raw) < 1) {
        throw new BadRequestError(`Query parameter "${name}" must be a positive integer`);
    }

    const number = Number(raw);

    if (max !== undefined && number > max) {
        throw new BadRequestError(`Query parameter "${name}" must not be greater than ${max}`);
    }

    return number;
}

function parseQuery(query) {
    const source = query ?? {};

    const isActive = readParam(source, 'isActive');
    if (isActive !== undefined && isActive !== 'true' && isActive !== 'false') {
        throw new BadRequestError('Query parameter "isActive" must be true or false');
    }

    const sort = readParam(source, 'sort');
    if (sort !== undefined && !SORT_FIELDS.includes(sort)) {
        throw new BadRequestError(`Query parameter "sort" must be one of: ${SORT_FIELDS.join(', ')}`);
    }

    const order = (readParam(source, 'order') ?? 'asc').toLowerCase();
    if (order !== 'asc' && order !== 'desc') {
        throw new BadRequestError('Query parameter "order" must be asc or desc');
    }

    return {
        search: readParam(source, 'search'),
        symbol: readParam(source, 'symbol'),
        category: readParam(source, 'category'),
        isActive: isActive === undefined ? undefined : isActive === 'true',
        sort,
        order,
        page: readInteger(readParam(source, 'page'), 'page', 1),
        limit: readInteger(readParam(source, 'limit'), 'limit', DEFAULT_LIMIT, MAX_LIMIT)
    };
}

function compareValues(a, b) {
    if (typeof a === 'string' && typeof b === 'string') {
        return a.localeCompare(b, undefined, { sensitivity: 'base' });
    }
    return a - b;
}

/* ---------- public API of the service ---------- */

// GET /api/coins?search=&symbol=&category=&isActive=&sort=&order=&page=&limit=
export async function getAllCoins(query) {
    const params = parseQuery(query);
    let coins = await coinRepository.findAll();

    // Search: case-insensitive partial match in name or symbol
    if (params.search) {
        const text = params.search.toLowerCase();
        coins = coins.filter(coin =>
            coin.name.toLowerCase().includes(text) ||
            coin.symbol.toLowerCase().includes(text)
        );
    }

    // Original project filter from Assignment 1 (exact symbol)
    if (params.symbol) {
        coins = coins.filter(coin =>
            coin.symbol.toLowerCase() === params.symbol.toLowerCase()
        );
    }

    if (params.category) {
        coins = coins.filter(coin =>
            coin.category.toLowerCase() === params.category.toLowerCase()
        );
    }

    if (params.isActive !== undefined) {
        coins = coins.filter(coin => coin.isActive === params.isActive);
    }

    // Sorting (ties are broken by ID so the order is stable)
    if (params.sort) {
        const direction = params.order === 'desc' ? -1 : 1;

        coins = [...coins].sort((a, b) => {
            const result = compareValues(a[params.sort], b[params.sort]);
            return result !== 0 ? result * direction : a.id - b.id;
        });
    }

    // Pagination. A page beyond the end gives an empty data array, not an error.
    const totalItems = coins.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / params.limit));
    const start = (params.page - 1) * params.limit;

    return {
        data: coins.slice(start, start + params.limit),
        pagination: {
            page: params.page,
            limit: params.limit,
            totalItems,
            totalPages
        }
    };
}

// GET /api/coins/:id
export async function getCoinById(id) {
    const coin = await coinRepository.findById(id);

    if (!coin) {
        throw new NotFoundError(`Coin with ID ${id} does not exist`);
    }

    return coin;
}

// POST /api/coins
export async function createCoin(data) {
    const coin = pickFields(data);

    assertComplete(coin);
    await assertUnique(coin);

    return coinRepository.create(coin);
}

// PUT /api/coins/:id  (full update: every field is required)
export async function updateCoin(id, data) {
    await getCoinById(id); // 404 if it does not exist

    const coin = pickFields(data);

    assertComplete(coin);
    await assertUnique(coin, id);

    return coinRepository.update(id, coin);
}

// PATCH /api/coins/:id  (partial update: only the sent fields change)
export async function patchCoin(id, data) {
    const existing = await getCoinById(id); // 404 if it does not exist
    const changes = pickFields(data);

    if (Object.keys(changes).length === 0) {
        throw new BadRequestError(
            `PATCH body must contain at least one of: ${COIN_FIELDS.join(', ')}`
        );
    }

    const { id: existingId, ...currentFields } = existing;
    const merged = { ...currentFields, ...changes };

    await assertUnique(merged, id);

    return coinRepository.update(id, merged);
}

// DELETE /api/coins/:id
export async function deleteCoin(id) {
    const removed = await coinRepository.remove(id);

    if (!removed) {
        throw new NotFoundError(`Coin with ID ${id} does not exist`);
    }
}

// GET /api/coins/stats
// Only ACTIVE coins are counted in the money values (inactive ones are
// not part of the current portfolio).
export async function getStats() {
    const coins = await coinRepository.findAll();
    const active = coins.filter(coin => coin.isActive);

    let totalValue = 0;
    let totalInvested = 0;
    const categories = new Map();

    const details = active.map(coin => {
        const value = coin.price * coin.quantity;
        const invested = coin.purchasePrice * coin.quantity;

        totalValue += value;
        totalInvested += invested;
        categories.set(coin.category, (categories.get(coin.category) ?? 0) + value);

        return {
            id: coin.id,
            name: coin.name,
            symbol: coin.symbol,
            profit: round(value - invested),
            profitPercent: round((value - invested) / invested * 100)
        };
    });

    const byProfitPercent = [...details].sort(
        (a, b) => b.profitPercent - a.profitPercent
    );

    const profit = totalValue - totalInvested;

    return {
        totalCoins: coins.length,
        activeCoins: active.length,
        inactiveCoins: coins.length - active.length,
        totalValue: round(totalValue),
        totalInvested: round(totalInvested),
        profit: round(profit),
        profitPercent: totalInvested > 0 ? round(profit / totalInvested * 100) : 0,
        bestPerformer: byProfitPercent[0] ?? null,
        worstPerformer: byProfitPercent[byProfitPercent.length - 1] ?? null,
        byCategory: [...categories.entries()]
            .map(([category, value]) => ({
                category,
                value: round(value),
                share: totalValue > 0 ? round(value / totalValue * 100) : 0
            }))
            .sort((a, b) => b.value - a.value)
    };
}