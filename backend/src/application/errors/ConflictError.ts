import { ApplicationError } from '@application/errors/ApplicationError.ts'

export class ConflictError extends ApplicationError {
  code = 'CONFLICT_ERROR'
  constructor(message: string) {
    super(message)
  }
}
