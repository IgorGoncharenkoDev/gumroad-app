/*
* Express automatically forwards every asynchronous error to the error middleware.
* So there is no need for try/catch inside controllers
* */

import type { NextFunction, Request, Response } from 'express'
import multer from 'multer'

import { AppError } from '@/errors/app.error'
import { ValidationError } from '@/errors/validation.error'
import { logger } from '@/lib/logger'

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  logger.error('Request failed', {
    error,
  })

  if (error instanceof ValidationError) {
    return res.status(error.statusCode).json({
      status: 'error',
      type: error.type,
      message: error.message,
      errors: error.errors,
    })
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      status: 'error',
      type: error.type,
      message: error.message,
    })
  }

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        status: 'error',
        message: 'File exceeds the maximum allowed size',
      })
    }

    return res.status(400).json({
      status: 'error',
      message: 'Invalid file upload',
    })
  }

  return res.status(500).json({
    status: 'error',
    type: 'external_error',
    message: 'Internal server error',
  })
}
