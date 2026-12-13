import http from 'node:http';
import { router } from './modules/router.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    try {
        await router(req, res);
    } catch (error) {
        console.error(error);

        res.writeHead(500, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
            error: 'Internal Server Error'
        }));
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});