
import {
    readJsonBody,
    InvalidJsonError
} from './bodyParser.js';

import { validateCoin } from './validation.js';
import { create } from './storage.js';

function sendJson(res, status, data) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

export async function handleCreateCoin(req, res) {
    let data;

    try {
        data = await readJsonBody(req);

    } catch (error) {
        if (error instanceof InvalidJsonError) {
            return sendJson(res, 400, {
                error: error.message
            });
        }

        throw error;
    }

    const validationError = validateCoin(data);

    if (validationError) {
        return sendJson(res, 400, {
            error: validationError
        });
    }

    const newCoin = await create(data);

    return sendJson(res, 201, newCoin);
}
