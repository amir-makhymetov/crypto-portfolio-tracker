
import { readFile } from 'node:fs/promises';
import { getAll } from './storage.js';
import { handleCreateCoin } from './coinController.js';

export async function router(req, res) {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && req.url === '/') {
        const html = await readFile('./public/index.html', 'utf8');

        res.writeHead(200, {
            'Content-Type': 'text/html'
        });

        res.end(html);
    }

    else if (req.method === 'GET' && req.url === '/style.css') {

    const css = await readFile('./public/style.css', 'utf8');

    res.writeHead(200, {
        'Content-Type': 'text/css'
    });

    res.end(css);
    }

    else if (req.method === 'GET' && req.url === '/app.js'){
        const js = await readFile('./public/app.js', 'utf8');
        res.writeHead(200,{
            'Content-Type':'text/javascript'
        });
    res.end(js)
    }

    else if (req.method === 'GET' && url.pathname === '/api/coins') {
    const coins = await getAll();
    const symbol = url.searchParams.get('symbol');
    let result = coins;
    if (symbol !== null) {
        result = coins.filter(c => c.symbol === symbol);
    }
    res.writeHead(200, {
        'Content-Type': 'application/json'
    });
    res.end(JSON.stringify(result));
    }

    else if (req.method === 'GET' && url.pathname.startsWith('/api/coins/') && url.pathname.split('/').length === 4) {
    const id = url.pathname.split('/')[3];
    const coins = await getAll();
    const coin = coins.find(c => String(c.id) === id);

        if (coin === undefined) {
            res.writeHead(404, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify({
                error: 'Coin not found'
            }));
        }
        else {
            res.writeHead(200, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify(coin));
        }
    }

    else if (req.method === 'GET' && url.pathname === '/api/coins') {
    const coins = await getAll();

    const symbol = url.searchParams.get('symbol');
    const isActive = url.searchParams.get('isActive');

    let result = coins;

    if (symbol !== null) {
        result = result.filter(c =>
            c.symbol.toUpperCase() === symbol.toUpperCase()
        );
    }

    if (isActive !== null) {
        result = result.filter(c =>
            String(c.isActive) === isActive
        );
    }

    res.writeHead(200, {
        'Content-Type': 'application/json'
    });

    res.end(JSON.stringify(result));
    }
}
