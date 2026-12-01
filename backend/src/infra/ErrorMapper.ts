import { ApplicationError } from '@application/errors/ApplicationError.ts'
import { ConflictError } from '@application/errors/ConflictError.ts'
import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { UnauthorizedError } from '@application/errors/UnauthorizedError.ts'
import { DomainError } from '@domain/errors/DomainError.ts'
import { HttpRestServer } from '@infra/http/HttpRestServer.ts'

export class ErrorMapper {
  static toRestResponse(error: Error): HttpRestServer.Response {
    const body = (code: string) => ({ code, message: error.message })
    if (error instanceof NotFoundError)
      return {
        statusCode: HttpRestServer.StatusCode.NotFound,
        body: body(error.code),
      }
    if (error instanceof UnauthorizedError)
      return {
        statusCode: HttpRestServer.StatusCode.Unauthorized,
        body: body(error.code),
      }
    if (error instanceof ConflictError)
      return {
        statusCode: HttpRestServer.StatusCode.Conflict,
        body: body(error.code),
      }
    if (error instanceof DomainError || error instanceof ApplicationError)
      return {
        statusCode: HttpRestServer.StatusCode.UnprocessableEntity,
        body: body(error.code),
      }
    return {
      statusCode: HttpRestServer.StatusCode.ServerError,
      body: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' },
    }
  }
}
