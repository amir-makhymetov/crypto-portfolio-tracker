import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getAll, getById } from './storage.js';
import { handleCreateCoin } from './coinController.js';
import { HttpError, sendJson } from './errors.js';

const STATIC_FILES = {
    '/': { file: '../public/index.html', type: 'text/html; charset=utf-8' },
    '/style.css': { file: '../public/style.css', type: 'text/css; charset=utf-8' },
    '/app.js': { file: '../public/app.js', type: 'text/javascript; charset=utf-8' }
};

const ID_ROUTE = /^\/api\/coins\/([^/]+)$/;

function methodNotAllowed(req, allowed) {
    throw new HttpError(
        405,
        `Method ${req.method} not allowed`,
        { Allow: allowed.join(', ') }
    );
}

export async function router(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;

    // Static files
    const staticFile = STATIC_FILES[pathname];
    if (staticFile) {
        if (req.method !== 'GET') {
            methodNotAllowed(req, ['GET']);
        }

        const filePath = fileURLToPath(new URL(staticFile.file, import.meta.url));
        const content = await readFile(filePath);

        res.writeHead(200, { 'Content-Type': staticFile.type });
        return res.end(content);
    }

    // /api/coins
    if (pathname === '/api/coins') {
        if (req.method === 'GET') {
            let result = await getAll();

            const symbol = url.searchParams.get('symbol');
            const isActive = url.searchParams.get('isActive');

            if (symbol !== null) {
                result = result.filter(c =>
                    c.symbol.toUpperCase() === symbol.toUpperCase()
                );
            }

            if (isActive !== null) {
                result = result.filter(c => String(c.isActive) === isActive);
            }

            return sendJson(res, 200, result);
        }

        if (req.method === 'POST') {
            return handleCreateCoin(req, res);
        }

        methodNotAllowed(req, ['GET', 'POST']);
    }

    // /api/coins/:id
    const idMatch = pathname.match(ID_ROUTE);
    if (idMatch) {
        if (req.method !== 'GET') {
            methodNotAllowed(req, ['GET']);
        }

        const id = idMatch[1];
        const coin = await getById(id);

        if (coin === null) {
            throw new HttpError(404, `Coin with id ${id} not found`);
        }

        return sendJson(res, 200, coin);
    }

    // Unknown API path -> JSON 404
    if (pathname.startsWith('/api')) {
        throw new HttpError(404, `Route ${pathname} not found`);
    }

    // Unknown other path -> HTML 404
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 - Not Found</h1>');
}