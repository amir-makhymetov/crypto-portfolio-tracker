function positive(value) {
  return Number.isFinite(value) && value > 0;
}

const rules = {
  name: value => typeof value === 'string' && value.length > 0 && value.length <= 80,
  symbol: value => typeof value === 'string' && /^[A-Z0-9]{1,12}$/.test(value),
  categoryId: value => Number.isInteger(value) && value > 0,
  quantity: positive,
  purchasePrice: positive,
  price: positive,
  isActive: value => typeof value === 'boolean'
};

export function validateCoin(req, res, next) {
  const data = req.body;
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.keys(data).length) {
    return next({ status: 400, message: 'A non-empty JSON object is required' });
  }

  for (const key of Object.keys(data)) {
    if (!Object.hasOwn(rules, key)) {
      return next({ status: 400, message: 'Field not allowed: ' + key });
    }
    if (typeof data[key] === 'string') data[key] = data[key].trim();
  }
  if (typeof data.symbol === 'string') data.symbol = data.symbol.toUpperCase();

  const details = [];
  for (const field of Object.keys(rules)) {
    if (req.method === 'PATCH' && !Object.hasOwn(data, field)) continue;
    if (!rules[field](data[field])) {
      details.push({ field, message: 'Invalid or missing ' + field });
    }
  }
  if (details.length) return next({ status: 400, message: 'Validation failed', details });
  next();
}

function pageNumber(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

export function validateQuery(req, res, next) {
  const checks = {
    category: value => value.trim().length > 0,
    symbol: value => /^[a-z0-9]{1,12}$/i.test(value),
    isActive: value => ['true', 'false'].includes(value),
    search: value => value.trim().length > 0,
    sort: value => ['price', 'name', 'symbol', 'category', 'quantity'].includes(value),
    order: value => ['asc', 'desc'].includes(value),
    page: pageNumber,
    limit: value => pageNumber(value) && Number(value) <= 100
  };
  for (const [key, value] of Object.entries(req.query)) {
    if (!Object.hasOwn(checks, key) || typeof value !== 'string' || !checks[key](value)) {
      return next({ status: 400, message: 'Invalid parameter: ' + key });
    }
  }
  next();
}

export function validateCoinId(req, res, next) {
    const id = req.params.id;

    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
        return next({
            status: 400,
            message: 'ID must be a positive integer'
        });
    }

    next();
}