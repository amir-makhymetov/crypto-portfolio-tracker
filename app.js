import express from 'express';

import categoryRoutes from './routes/categoryRoutes.js';

import { fileURLToPath } from 'node:url';

import coinRoutes from './routes/coinRoutes.js';

import externalRoutes from './routes/externalRoutes.js';

import { logger } from './middleware/logger.js';

import {
    errorHandler,
    notFound
} from './middleware/errorHandler.js';

const app = express();

const publicDir = fileURLToPath(
    new URL('./public/', import.meta.url)
);

// Middleware
app.use(logger);

app.use(express.json());

// Frontend
app.get('/', (req, res) => {
    res.sendFile('index.html', {
        root: publicDir
    });
});

app.use(express.static(publicDir));

// API
app.use('/api/coins', coinRoutes);
app.use('/api/categories', categoryRoutes);

app.use('/api/external', externalRoutes);

// Error handling
app.use(notFound);

app.use(errorHandler);

export default app;