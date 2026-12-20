import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logger } from './modules/logger.js';
import router from './modules/router.js';
import { notFoundHandler, errorHandler } from './modules/errors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Логгер — до маршрутов
app.use(logger);

// 2. Парсинг JSON и статика фронтенда
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 3. Основные маршруты API
app.use('/api', router);

// 4. 404 и единый обработчик ошибок — в самом конце
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});