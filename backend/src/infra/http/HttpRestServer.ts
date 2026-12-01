export interface HttpRestServer {
  register(
    method: HttpRestServer.AcceptedMethods,
    url: string,
    callback: (
      request: HttpRestServer.Request,
    ) => Promise<HttpRestServer.Response>,
    options?: HttpRestServer.RouteOptions,
  ): void
  listen(port: number): Promise<void>
  close(): Promise<void>
}

export namespace HttpRestServer {
  export type AuthenticatedUser = {
    userId: string
    email: string
    name: string
  }
  export type Request = {
    params?: any
    body?: any
    query?: any
    /** Preenchido pelo adapter quando a rota exige autenticação e o token é válido. */
    user?: AuthenticatedUser
  }
  export type Response = {
    statusCode: HttpRestServer.StatusCode
    body?: any
  }
  export type RouteOptions = {
    /** Exige "Authorization: Bearer <token>"; sem token válido a resposta é 401. Padrão: true. */
    authenticated?: boolean
  }
  export const AcceptedMethodsList = ['GET', 'POST', 'PUT', 'DELETE'] as const
  export type AcceptedMethods = (typeof AcceptedMethodsList)[number]
  export enum StatusCode {
    Ok = 200,
    Created = 201,
    NoContent = 204,
    BadRequest = 400,
    Unauthorized = 401,
    NotFound = 404,
    Conflict = 409,
    UnprocessableEntity = 422,
    ServerError = 500,
  }
}

/** Usuário autenticado da requisição; o adapter garante que existe nas rotas autenticadas. */
export function currentUserId(request: HttpRestServer.Request): string {
  if (!request.user)
    throw new Error('Rota autenticada sem usuário na requisição')
  return request.user.userId
}
