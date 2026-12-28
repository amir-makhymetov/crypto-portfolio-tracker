import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';
// Return all coins
export async function findAll(filters = {}) {
    const { search, symbol, category, isActive } = filters;

    const { rows } = await pool.query(`
        SELECT
            c.id,
            c.name,
            c.symbol,
            c.category_id AS "categoryId",
            cat.name AS category,
            c.price::float8 AS price,
            c.purchase_price::float8 AS "purchasePrice",
            c.quantity::float8 AS quantity,
            c.is_active AS "isActive"
        FROM coins c
        JOIN categories cat ON c.category_id = cat.id
        WHERE ($1::text IS NULL OR c.name ILIKE $1 OR c.symbol ILIKE $1)
        AND ($2::text IS NULL OR LOWER(c.symbol) = LOWER($2))
        AND ($3::text IS NULL OR LOWER(cat.name) = LOWER($3))
        AND ($4::boolean IS NULL OR c.is_active = $4)
        ORDER BY c.id
    `, [
        search ? `%${search.replace(/[\\%_]/g, '\\$&')}%` : null,
        symbol ?? null,
        category ?? null,
        isActive ?? null
    ]);

    return rows;
}

// Return one coin or null
export async function findById(id) {
    const { rows } = await pool.query(`
        SELECT
            c.id,
            c.name,
            c.symbol,
            c.category_id AS "categoryId",
            cat.name AS category,
            c.price::float8 AS price,
            c.purchase_price::float8 AS "purchasePrice",
            c.quantity::float8 AS quantity,
            c.is_active AS "isActive"
        FROM coins c
        JOIN categories cat ON c.category_id = cat.id
        WHERE c.id = $1
    `, [id]);

    return rows[0] ?? null;
}

// Save a new coin. The ID is generated here, on the server.
export async function create(data) {
    const { rows } = await pool.query(`
        INSERT INTO coins
        (name, symbol, category_id, price, purchase_price, quantity, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
    `, [
        data.name,
        data.symbol,
        data.categoryId,
        data.price,
        data.purchasePrice,
        data.quantity,
        data.isActive
    ]);

    return findById(rows[0].id);
}

// Replace an existing coin. The ID never changes. Returns null if not found.
export async function update(id, data) {
    const { rows } = await pool.query(`
        UPDATE coins
        SET name = $2,
            symbol = $3,
            category_id = $4,
            price = $5,
            purchase_price = $6,
            quantity = $7,
            is_active = $8
        WHERE id = $1
        RETURNING id
    `, [
        id,
        data.name,
        data.symbol,
        data.categoryId,
        data.price,
        data.purchasePrice,
        data.quantity,
        data.isActive
    ]);

    if (!rows.length) {
        return null;
    }

    return findById(rows[0].id);
}

// Delete a coin. Returns true if it existed, false otherwise.
export async function remove(id) {
    const result = await pool.query(`
        DELETE FROM coins
        WHERE id = $1
    `, [id]);

    return result.rowCount > 0;
}