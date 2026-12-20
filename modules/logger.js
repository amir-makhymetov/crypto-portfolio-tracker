import fs from 'node:fs/promises';
import path from 'node:path';

const LOG_DIR = path.resolve('logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

export function logger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    const url = req.originalUrl || req.url;
    const line = `[${new Date().toISOString()}] ${req.method} ${url} ${res.statusCode} ${durationMs}ms\n`;

    console.log(line.trim());

    fs.mkdir(LOG_DIR, { recursive: true })
      .then(() => fs.appendFile(LOG_FILE, line, 'utf8'))
      .catch(() => {
        // Ошибка записи лога не должна ломать ответ клиенту
      });
  });

  next();
}