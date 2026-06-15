export class HttpError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const badRequest = (message: string, code = "bad_request") =>
  new HttpError(400, code, message);

export const unauthorized = (message = "unauthorized", code = "unauthorized") =>
  new HttpError(401, code, message);

export const forbidden = (message = "forbidden", code = "forbidden") =>
  new HttpError(403, code, message);

export const notFound = (message = "not_found", code = "not_found") =>
  new HttpError(404, code, message);

export const conflict = (message: string, code = "conflict") =>
  new HttpError(409, code, message);
