import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Repository layer: the ONLY place that reads and writes data/coins.json.
// It knows nothing about HTTP (no req/res, no status codes).
// COINS_DATA_FILE lets tests use a temporary copy of the data.
const FILE_PATH = process.env.COINS_DATA_FILE
    ?? fileURLToPath(new URL('../data/coins.json', import.meta.url));

// All operations run one after another, so two requests can never
// read the same old data and overwrite each other's changes.
let queue = Promise.resolve();

function enqueue(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
}

async function readCoins() {
    let content;

    try {
        content = await readFile(FILE_PATH, 'utf8');
    } catch (error) {
        if (error.code === 'ENOENT') {
            // No data file yet: start with an empty list and create the file
            await writeCoins([]);
            return [];
        }
        throw error;
    }

    let coins;

    try {
        coins = JSON.parse(content);
    } catch (error) {
        throw new Error('Stored data is not valid JSON', { cause: error });
    }

    if (!Array.isArray(coins)) {
        throw new Error('Stored data must be a JSON array');
    }

    return coins;
}

async function writeCoins(coins) {
    await mkdir(path.dirname(FILE_PATH), { recursive: true });

    // Write to a temporary file first and then rename it,
    // so the data file is never left half-written.
    const tempPath = `${FILE_PATH}.tmp`;
    await writeFile(tempPath, JSON.stringify(coins, null, 2), 'utf8');
    await rename(tempPath, FILE_PATH);
}

// Return all coins
export async function findAll() {
    return enqueue(readCoins);
}

// Return one coin or null
export async function findById(id) {
    return enqueue(async () => {
        const coins = await readCoins();
        return coins.find(coin => String(coin.id) === String(id)) ?? null;
    });
}

// Save a new coin. The ID is generated here, on the server.
export async function create(data) {
    return enqueue(async () => {
        const coins = await readCoins();

        const nextId = coins.reduce(
            (max, coin) => Math.max(max, Number(coin.id) || 0), 0
        ) + 1;

        // Any id inside data is ignored: the server always generates it
        const { id: ignoredId, ...fields } = data;
        const newCoin = { id: nextId, ...fields };

        coins.push(newCoin);
        await writeCoins(coins);

        return newCoin;
    });
}

// Replace an existing coin. The ID never changes. Returns null if not found.
export async function update(id, data) {
    return enqueue(async () => {
        const coins = await readCoins();
        const index = coins.findIndex(coin => String(coin.id) === String(id));

        if (index === -1) {
            return null;
        }

        // The existing ID is kept; any id inside data is ignored
        const { id: ignoredId, ...fields } = data;
        const updatedCoin = { id: coins[index].id, ...fields };

        coins[index] = updatedCoin;
        await writeCoins(coins);

        return updatedCoin;
    });
}

// Delete a coin. Returns true if it existed, false otherwise.
export async function remove(id) {
    return enqueue(async () => {
        const coins = await readCoins();
        const index = coins.findIndex(coin => String(coin.id) === String(id));

        if (index === -1) {
            return false;
        }

        coins.splice(index, 1);
        await writeCoins(coins);

        return true;
    });
}