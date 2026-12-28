// Application errors thrown by the service layer.
// They carry an HTTP-compatible status, but they know nothing about Express:
// the centralized errorHandler middleware turns them into responses.

export class AppError extends Error {
    constructor(status, title, message) {
        super(message);
        this.name = new.target.name;
        this.status = status;   // e.g. 404
        this.title = title;     // e.g. 'Not Found'
    }
}

export class BadRequestError extends AppError {
    constructor(message) {
        super(400, 'Bad Request', message);
    }
}

export class NotFoundError extends AppError {
    constructor(message) {
        super(404, 'Not Found', message);
    }
}

export class ConflictError extends AppError {
    constructor(message) {
        super(409, 'Conflict', message);
    }
}
export class BadGatewayError extends AppError {
    constructor(message) {
        super(502, 'Bad Gateway', message);
    }
}