import { Router } from 'express';
import { getById } from './storage.js';
import { handleGetCoins, handleCreateCoin } from './coinController.js';
import {
  validateCoinQuery,
  validateCoinBody,
  validateCoinId,
} from './validation.js';
import { AppError, methodNotAllowed } from './errors.js';

const router = Router();

// Список монет с валидацией query и поиском/фильтром/сортировкой/пагинацией
router.get('/coins', validateCoinQuery, handleGetCoins);

// Создание монеты с валидацией тела запроса
router.post('/coins', validateCoinBody, handleCreateCoin);

// Запрещённые методы для /api/coins
router.all('/coins', methodNotAllowed(['GET', 'POST']));

// Получение одной монеты по ID
router.get('/coins/:id', validateCoinId, async (req, res, next) => {
  try {
    const coin = await getById(req.params.id);
    if (!coin) {
      return next(new AppError(404, 'Coin not found'));
    }
    return res.status(200).json(coin);
  } catch (error) {
    return next(error);
  }
});

// Запрещённые методы для /api/coins/:id
router.all('/coins/:id', methodNotAllowed(['GET']));

export default router;