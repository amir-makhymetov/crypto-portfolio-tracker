import { readJsonBody, InvalidJsonError } from './bodyParser.js';
import { validateCoin } from './validation.js';
import { create } from './storage.js';
import { HttpError, sendJson } from './errors.js';

export async function handleCreateCoin(req, res) {
    let data;

    try {
        data = await readJsonBody(req);
    } catch (error) {
        if (error instanceof InvalidJsonError) {
            throw new HttpError(400, error.message);
        }
        throw error;
    }

    const validationError = validateCoin(data);

    if (validationError) {
        throw new HttpError(400, validationError);
    }

    const newCoin = await create(data);

    return sendJson(res, 201, newCoin);
}