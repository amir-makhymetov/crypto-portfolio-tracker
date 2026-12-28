import {
    BadRequestError,
    NotFoundError,
    BadGatewayError
} from '../errors/appErrors.js';

// External API: CoinGecko (free, no key needed for a few requests per minute)
const BASE_URL = 'https://api.coingecko.com/api/v3';
const TIMEOUT_MS = 8000;

async function fetchJson(path) {
    const headers = { accept: 'application/json' };

    // Optional demo key from .env (read at call time, after dotenv is loaded)
    if (process.env.COINGECKO_API_KEY) {
        headers['x-cg-demo-api-key'] = process.env.COINGECKO_API_KEY;
    }

    let response;

    try {
        response = await fetch(`${BASE_URL}${path}`, {
            headers,
            signal: AbortSignal.timeout(TIMEOUT_MS)
        });
    } catch (error) {
        console.error('External API request failed:', error.message);
        throw new BadGatewayError('External API is unreachable or too slow');
    }

    if (response.status === 429) {
        throw new BadGatewayError('External API rate limit exceeded, try again in a minute');
    }

    if (!response.ok) {
        throw new BadGatewayError(`External API responded with status ${response.status}`);
    }

    try {
        return await response.json();
    } catch {
        throw new BadGatewayError('External API returned invalid data');
    }
}

function round(value) {
    return typeof value === 'number' ? Math.round(value * 100) / 100 : null;
}

// GET /api/external?query=bitcoin
export async function getExternalCoin(query) {
    if (typeof query !== 'string' || query.trim() === '') {
        throw new BadRequestError(
            'Query parameter "query" is required, for example ?query=bitcoin'
        );
    }

    const text = query.trim();

    if (text.length > 50) {
        throw new BadRequestError('Query parameter "query" must be at most 50 characters');
    }

    // Step 1: find the coin id by name or symbol
    const search = await fetchJson(`/search?query=${encodeURIComponent(text)}`);
    const found = search?.coins?.[0];

    if (!found) {
        throw new NotFoundError(`Cryptocurrency "${text}" was not found in the external API`);
    }

    // Step 2: get the current market data
    const markets = await fetchJson(
        `/coins/markets?vs_currency=usd&ids=${encodeURIComponent(found.id)}`
    );
    const coin = markets?.[0];

    if (!coin) {
        throw new NotFoundError(`No market data for "${text}" in the external API`);
    }

    // Return only the needed fields
    return {
        name: coin.name,
        symbol: String(coin.symbol).toUpperCase(),
        priceUsd: coin.current_price,
        change24hPercent: round(coin.price_change_percentage_24h),
        marketCapUsd: coin.market_cap
    };
}