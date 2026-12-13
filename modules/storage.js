import { readFile } from 'node:fs/promises';

export async function getAll() {
    const data = await readFile('./data/coins.json', 'utf8');
    return JSON.parse(data);
}