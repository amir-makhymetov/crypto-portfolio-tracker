    
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const filePath = fileURLToPath(
    new URL('../data/coins.json', import.meta.url)
);

let queue = Promise.resolve();

function enqueue(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
}

// Read all coins from the JSON file
async function readCoins() {
    try {
        const content = await readFile(filePath, 'utf8');
        const coins = JSON.parse(content);

        if (!Array.isArray(coins)) {
            throw new Error('Invalid storage format');
        }

        return coins;

    } catch (error) {
        if (error.code === 'ENOENT') {
            await mkdir(path.dirname(filePath), {
                recursive: true
            });

            await writeFile(filePath, '[]', 'utf8');
            return [];
        }

        throw error;
    }
}

// Return all coins
export async function getAll() {
    return enqueue(readCoins);
}

// Find a coin by ID
export async function getById(id) {
    const coins = await getAll();

    return coins.find(
        coin => String(coin.id) === String(id)
    ) ?? null;
}

// Create and save a new coin
export async function create(data) {
    return enqueue(async () => {
        const coins = await readCoins();

        const newId = coins.reduce(
            (max, coin) => Math.max(max, coin.id), 0
        ) + 1;

        const newCoin = {
            id: newId,
            name: data.name.trim(),
            symbol: data.symbol.trim().toUpperCase(),
            category: data.category.trim(),
            price: data.price,
            purchasePrice: data.purchasePrice,
            quantity: data.quantity,
            isActive: data.isActive
        };

        coins.push(newCoin);

        const tempPath = filePath + '.tmp';

        await writeFile(
            tempPath,
            JSON.stringify(coins, null, 2),
            'utf8'
        );

        await rename(tempPath, filePath);

        return newCoin;
    });
}
