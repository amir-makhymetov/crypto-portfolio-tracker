import express from 'express';
import { fileURLToPath } from 'node:url';

import coinRoutes from './routes/coinRoutes.js';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

const publicDir = fileURLToPath(
    new URL('./public/', import.meta.url)
);

// Middleware
app.use(logger);
app.use(express.json());

// Main page
app.get('/', (req, res) => {
    res.sendFile('index.html', {
        root: publicDir
    });
});

// Static files
app.use(express.static(publicDir));

// API routes
app.use('/api/coins', coinRoutes);

// 404 - Route not found
app.use((req, res, next) => {
    const error = new Error('Route not found');
    error.status = 404;
    next(error);
});

// Centralized error handling
app.use(errorHandler);

export default app;