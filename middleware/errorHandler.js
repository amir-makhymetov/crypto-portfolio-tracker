import { mapPgError } from '../errors/pgErrors.js';
import { STATUS_CODES } from 'node:http';

export function notFound(req, res, next) {
  next({ status: 404, message: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // PostgreSQL errors -> 400 / 409 (anything else stays as it is)
  err = mapPgError(err) ?? err;

  const status = err.status || 500;
  if (status >= 500) console.error(req.requestId, err);
  if (err.headers) res.set(err.headers);
  const message = err.type === 'entity.parse.failed' ? 'Invalid JSON body' : err.message;
  res.status(status).json({
    error: err.title || STATUS_CODES[status],
    message: status >= 500 ? 'Internal Server Error' : message,
    details: err.details,
    requestId: req.requestId
  });
}