import type { ContentfulStatusCode } from 'hono/utils/http-status'

import { StatusCodes } from 'http-status-codes'

export class AppError extends Error {
  private constructor(
    public readonly statusCode: ContentfulStatusCode,
    message: string,
    name: string,
  ) {
    super(message)
    this.name = name
  }

  static badRequest(message: string) {
    return new AppError(StatusCodes.BAD_REQUEST, message, 'Bad Request')
  }

  static unauthorized(message: string) {
    return new AppError(StatusCodes.UNAUTHORIZED, message, 'Unauthorized')
  }

  static forbidden(message: string) {
    return new AppError(StatusCodes.FORBIDDEN, message, 'Forbidden')
  }

  static notFound(message: string) {
    return new AppError(StatusCodes.NOT_FOUND, message, 'Not Found')
  }

  static conflict(message: string) {
    return new AppError(StatusCodes.CONFLICT, message, 'Conflict')
  }

  static internalServer(message: string) {
    return new AppError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      message,
      'Internal Server Error',
    )
  }
}
