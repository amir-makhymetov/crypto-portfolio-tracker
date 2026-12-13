import { readFile } from 'node:fs/promises';
import { getAll } from './storage.js';
import { handleCreateCoin } from './coinController.js';

export async function router(req, res) {
    const url = new URL(req.url, 'http://localhost');
    // HTML
    if (req.method === 'GET' && url.pathname === '/') {
        const html = await readFile('./public/index.html', 'utf8');
        res.writeHead(200, {
            'Content-Type': 'text/html'
        });

        res.end(html);
    }
    // CSS
    else if (req.method === 'GET' && url.pathname === '/style.css') {
        const css = await readFile('./public/style.css', 'utf8');
        res.writeHead(200, {
            'Content-Type': 'text/css'
        });

        res.end(css);
    }
    // JavaScript
    else if (req.method === 'GET' && url.pathname === '/app.js') {
        const js = await readFile('./public/app.js', 'utf8');

        res.writeHead(200, {
            'Content-Type': 'text/javascript'
        });
        res.end(js);
    }
    // GET all coins and filtering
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
    // GET coin by ID
    else if (req.method === 'GET' &&
        url.pathname.startsWith('/api/coins/') &&
        url.pathname.split('/').length === 4 &&
        url.pathname.split('/')[3] !== '') {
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

    // POST new coin
    else if (req.method === 'POST' && url.pathname === '/api/coins') {
        await handleCreateCoin(req, res);
    }

    // 405 Method Not Allowed
    else if (url.pathname === '/api/coins') {
        res.writeHead(405, {
            'Content-Type': 'application/json',
            'Allow': 'GET, POST'
        });

        res.end(JSON.stringify({
            error: 'Method not allowed'
        }));
    }

    else if ((url.pathname.startsWith('/api/coins/') &&
        url.pathname.split('/').length === 4 &&
        url.pathname.split('/')[3] !== '') ||
        url.pathname === '/' ||
        url.pathname === '/style.css' ||
        url.pathname === '/app.js') {

        res.writeHead(405, {
            'Content-Type': 'application/json',
            'Allow': 'GET'
        });

        res.end(JSON.stringify({
            error: 'Method not allowed'
        }));
    }
    // 404 Not Found
    else {
        if (url.pathname.startsWith('/api')) {
            res.writeHead(404, {
                'Content-Type': 'application/json'
            });
            res.end(JSON.stringify({
                error: 'Not found'
            }));
        }
        else {
            res.writeHead(404, {
                'Content-Type': 'text/html'
            });

            res.end('<h1>404 - Not Found</h1>');
        }
    }
}