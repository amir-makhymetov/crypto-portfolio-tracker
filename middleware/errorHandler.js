// 404 - Route not found
export function notFound(req, res, next) {
    const error = new Error('Route not found');
    error.status = 404;

    next(error);
}

// Centralized error handling
export function errorHandler(err, req, res, next) {
    const status = err.status || 500;

    if (status >= 500) {
        console.error(err);
    }

    res.status(status).json({
        error: status >= 500
            ? 'Internal Server Error'
            : err.message,
        requestId: req.requestId
    });
}