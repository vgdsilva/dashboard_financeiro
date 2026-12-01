import { ApplicationError } from '@application/errors/ApplicationError.ts'

export class UnauthorizedError extends ApplicationError {
  code = 'UNAUTHORIZED_ERROR'
  constructor(message: string) {
    super(message)
  }
}
