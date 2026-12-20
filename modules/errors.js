export class AppError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

export function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    next(
      new AppError(405, `Method ${req.method} not allowed`, {
        Allow: allowedMethods.join(', '),
      })
    );
  };
}

export function notFoundHandler(req, res, next) {
  next(new AppError(404, 'Route not found'));
}

export function errorHandler(err, req, res, next) {
  // Битый JSON при парсинге тела запроса
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  const status = err.status || 500;

  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }

  if (err.headers) {
    res.set(err.headers);
  }

  return res.status(status).json({ error: err.message || 'Error' });
}