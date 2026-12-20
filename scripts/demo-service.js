// Demo of the Service + Repository layers without Express.
// Run: node scripts/demo-service.js
// It works on a TEMPORARY COPY of data/coins.json, so real data is not changed.

import { copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../data/coins.json', import.meta.url));
const temp = path.join(tmpdir(), `coins-demo-${Date.now()}.json`);

await copyFile(source, temp);
process.env.COINS_DATA_FILE = temp; // must be set before importing the service

const service = await import('../services/coinService.js');

function title(text) {
    console.log(`\n=== ${text} ===`);
}

async function run(label, action) {
    title(label);
    try {
        const result = await action();
        console.log(result === undefined ? '(no result, success)' : JSON.stringify(result, null, 2));
    } catch (error) {
        console.log(`ERROR ${error.status ?? 500} ${error.title ?? ''}: ${error.message}`);
    }
}

const newCoin = {
    name: 'Polkadot',
    symbol: 'dot',
    category: 'Layer 0',
    price: 7.5,
    purchasePrice: 6.9,
    quantity: 20,
    isActive: true
};

await run('getAllCoins: first page (default limit 10)', async () => {
    const result = await service.getAllCoins({});
    return { count: result.data.length, pagination: result.pagination };
});

await run('getAllCoins: search=coin, sort=price, order=desc, limit=3', () =>
    service.getAllCoins({ search: 'coin', sort: 'price', order: 'desc', limit: '3' })
);

await run('getAllCoins: isActive=false', () =>
    service.getAllCoins({ isActive: 'false' })
);

await run('getAllCoins: page=99 (empty data, no error)', () =>
    service.getAllCoins({ page: '99' })
);

await run('getAllCoins: sort=color (invalid -> 400)', () =>
    service.getAllCoins({ sort: 'color' })
);

await run('getCoinById(1)', () => service.getCoinById(1));
await run('getCoinById(999) -> 404', () => service.getCoinById(999));

await run('createCoin: Polkadot (symbol is normalized, ID generated)', () =>
    service.createCoin({ ...newCoin, id: 777 })
);

await run('createCoin: duplicate symbol -> 409', () =>
    service.createCoin({ ...newCoin, name: 'Another Polkadot' })
);

await run('updateCoin (PUT) id=21: full replace', () =>
    service.updateCoin(21, { ...newCoin, price: 8, quantity: 25 })
);

await run('patchCoin (PATCH) id=21: only price', () =>
    service.patchCoin(21, { price: 9.1 })
);

await run('patchCoin: symbol of another coin -> 409', () =>
    service.patchCoin(21, { symbol: 'BTC' })
);

await run('patchCoin: empty body -> 400', () => service.patchCoin(21, {}));

await run('deleteCoin(21)', () => service.deleteCoin(21));
await run('deleteCoin(21) again -> 404', () => service.deleteCoin(21));

await run('getStats()', () => service.getStats());