import type { ErrorHandler } from 'hono'

import { StatusCodes } from 'http-status-codes'
import OpenAI from 'openai'
import { z } from 'zod'

import { AppError } from '@/errors/app-error'

export const errorHandler: ErrorHandler = (error, c) => {
  if (error instanceof AppError) {
    return c.json({ success: false, message: error.message }, error.statusCode)
  }

  if (error instanceof z.ZodError) {
    const { fieldErrors } = z.flattenError(error)
    const firstError = error.issues.at(0)?.message

    return c.json(
      {
        success: false,
        message: firstError ?? 'Some fields are invalid',
        errors: fieldErrors,
      },
      StatusCodes.BAD_REQUEST,
    )
  }

  if (error instanceof OpenAI.APIError) {
    return c.json(
      {
        success: false,
        message: error.message,
      },
      error.status,
    )
  }

  return c.json(
    { success: false, message: 'Something went wrong, try again later' },
    StatusCodes.INTERNAL_SERVER_ERROR,
  )
}
