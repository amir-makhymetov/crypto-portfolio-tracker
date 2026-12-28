import express from 'express';

import * as controller from '../controllers/coinController.js';

import {
    validateCoin,
    validateQuery,
    validateCoinId
} from '../middleware/validation.js';

const router = express.Router();
router.param('id', validateCoinId);

// 405 - Method Not Allowed
function methodNotAllowed(req, res, next) {
    const error = new Error('Method Not Allowed');
    error.status = 405;

    next(error);
}

// All coins
router.get('/', validateQuery, controller.getAll);

router.post('/', validateCoin, controller.create);

router.all('/', (req, res, next) => {
    res.set('Allow', 'GET, HEAD, POST');
    methodNotAllowed(req, res, next);
});

// Portfolio statistics
router.get('/stats', controller.getStats);

router.all('/stats', (req, res, next) => {
    res.set('Allow', 'GET, HEAD');
    methodNotAllowed(req, res, next);
});

// Individual coin
router.get('/:id', controller.getById);

router.put('/:id', validateCoin, controller.update);

router.patch('/:id', validateCoin, controller.patch);

router.delete('/:id', controller.remove);

router.all('/:id', (req, res, next) => {
    res.set('Allow', 'GET, HEAD, PUT, PATCH, DELETE');
    methodNotAllowed(req, res, next);
});

export default router;