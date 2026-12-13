import { readFile } from 'node:fs/promises';
import { getAll } from './storage.js';

export async function router(req, res) {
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

    else if (req.method === 'GET' && req.url === '/api/coins') {

    const coins = await getAll();

    res.writeHead(200, {
        'Content-Type': 'application/json'
    });

    res.end(JSON.stringify(coins));
}
    else {
        res.writeHead(404);
        res.end('Not found');
    }
}