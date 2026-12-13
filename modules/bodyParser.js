
export class InvalidJsonError extends Error {}

export async function readJsonBody(req) {
    let body = '';

    req.setEncoding('utf8');

    for await (const chunk of req) {
        body += chunk;
    }

    try {
        return JSON.parse(body);
    } catch {
        throw new InvalidJsonError(
            'Request body must contain valid JSON'
        );
    }
}
