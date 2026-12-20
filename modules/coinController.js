import { getAll, create } from './storage.js';
import { AppError } from './errors.js';

function sendJson(res, status, data) {
  res.status(status).json(data);
}

function applyCoinQuery(coins, query = {}) {
  const {
    q = '',
    isActive = null,
    sort = 'name',
    order = 'asc',
    page = 1,
    limit = 10,
  } = query;

  let list = Array.isArray(coins) ? coins : [];

  // 1. Поиск по названию и символу
  if (q) {
    list = list.filter((coin) => {
      const name = String(coin.name || '').toLowerCase();
      const symbol = String(coin.symbol || '').toLowerCase();
      return name.includes(q) || symbol.includes(q);
    });
  }

  // 2. Фильтрация по активности
  if (isActive !== null) {
    list = list.filter((coin) => Boolean(coin.isActive) === isActive);
  }

  // 3. Сортировка по цене или названию
  const direction = order === 'desc' ? -1 : 1;
  list = [...list].sort((a, b) => {
    if (sort === 'price') {
      return (Number(a.price || 0) - Number(b.price || 0)) * direction;
    }
    return String(a.name || '').localeCompare(String(b.name || '')) * direction;
  });

  // 4. Пагинация
  const total = list.length;
  const start = (page - 1) * limit;
  const items = list.slice(start, start + limit);

  return { items, page, limit, total };
}

export async function handleGetCoins(req, res, next) {
  try {
    const coins = await getAll();
    const result = applyCoinQuery(coins, req.coinQuery);
    return sendJson(res, 200, result);
  } catch (error) {
    return next(error);
  }
}

export async function handleCreateCoin(req, res, next) {
  try {
    const data = req.body;
    const coins = await getAll();
    // ...остальная логика создания монеты без изменений

    const exists = coins.some(
      (coin) => String(coin.symbol || '').toUpperCase() === String(data.symbol || '').toUpperCase()
    );
    if (exists) {
      return next(new AppError(409, 'Coin with this symbol already exists'));
    }

    const newCoin = await create(data);
    return sendJson(res, 201, newCoin);
  } catch (error) {
    return next(error);
  }
}