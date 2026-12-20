const ALLOWED_SORT = new Set(['price', 'name', 'symbol']);

function isPositiveNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

// Оставляем чистую функцию, чтобы не ломать старые вызовы/тесты
export function validateCoin(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Request body must be a JSON object';
    }

    if (
        typeof data.name !== 'string' ||
        data.name.trim().length === 0 ||
        data.name.trim().length > 80
    ) {
        return 'Name must contain 1 to 80 characters';
    }

    if (
        typeof data.symbol !== 'string' ||
        !/^[A-Z0-9]{1,12}$/.test(data.symbol.trim().toUpperCase())
    ) {
        return 'Invalid cryptocurrency symbol';
    }

    if (
        typeof data.category !== 'string' ||
        data.category.trim().length === 0 ||
        data.category.trim().length > 50
    ) {
        return 'Category must contain 1 to 50 characters';
    }

    if (!isPositiveNumber(data.price)) {
        return 'Price must be a positive number';
    }

    if (!isPositiveNumber(data.purchasePrice)) {
        return 'Purchase price must be a positive number';
    }

    if (!isPositiveNumber(data.quantity)) {
        return 'Quantity must be a positive number';
    }

    if (typeof data.isActive !== 'boolean') {
        return 'isActive must be a boolean';
    }

    return null;
}

// Express middleware: проверка тела POST /api/coins
export function validateCoinBody(req, res, next) {
    const error = validateCoin(req.body);
    if (error) {
        return res.status(400).json({ error });
    }

    req.body.name = req.body.name.trim();
    req.body.symbol = req.body.symbol.trim().toUpperCase();
    req.body.category = req.body.category.trim();
    next();
}

// Express middleware: защита :id в /api/coins/:id
export function validateCoinId(req, res, next) {
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
        return res.status(400).json({ error: 'Invalid coin id' });
    }
    req.coinId = Number(id);
    next();
}

// Express middleware: поиск, фильтр, сортировка, пагинация для GET /api/coins
export function validateCoinQuery(req, res, next) {
    const {
        q = '',
        isActive,
        sort = 'name',
        order = 'asc',
        page = '1',
        limit = '10',
    } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (!Number.isInteger(pageNum) || pageNum < 1) {
        return res.status(400).json({ error: 'page must be a positive integer' });
    }
    if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({ error: 'limit must be between 1 and 100' });
    }
    if (!ALLOWED_SORT.has(sort)) {
        return res.status(400).json({ error: 'sort must be price, name, or symbol' });
    }
    if (order !== 'asc' && order !== 'desc') {
        return res.status(400).json({ error: 'order must be asc or desc' });
    }

    let activeFilter = null;
    if (isActive !== undefined) {
        if (isActive !== 'true' && isActive !== 'false') {
            return res.status(400).json({ error: 'isActive must be true or false' });
        }
        activeFilter = isActive === 'true';
    }

    req.coinQuery = {
        q: String(q).trim().toLowerCase(),
        isActive: activeFilter,
        sort,
        order,
        page: pageNum,
        limit: limitNum,
    };

    next();
}