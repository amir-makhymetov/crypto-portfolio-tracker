import http from 'node:http';
import { router } from './modules/router.js';
import { logRequest } from './modules/logger.js';
import { handleError } from './modules/errors.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    logRequest(req, res);

    try {
        await router(req, res);
    } catch (error) {
        handleError(error, res);
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});