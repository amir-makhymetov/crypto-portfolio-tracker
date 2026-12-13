export class HttpError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

export function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

export function sendError(res, status, message, headers = {}) {
  sendJson(res, status, { error: message }, headers);
}

export function handleError(err, res) {
  if (err instanceof HttpError) {
    return sendError(res, err.status, err.message, err.headers);
  }
  // неожиданная ошибка: детали только в терминал
  console.error(err);
  if (!res.headersSent) {
    sendError(res, 500, 'Internal Server Error');
  } else {
    res.end();
  }
}