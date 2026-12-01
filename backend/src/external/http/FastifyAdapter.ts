import { TokenManager } from '@application/security/TokenManager.ts'
import fastifyCors from '@fastify/cors'
import { ErrorMapper } from '@infra/ErrorMapper.ts'
import { HttpRestServer } from '@infra/http/HttpRestServer.ts'
import fastify, { FastifyInstance, FastifyRequest } from 'fastify'

export class FastifyAdapter implements HttpRestServer {
  private app: FastifyInstance

  constructor(
    private tokenManager: TokenManager,
    options: FastifyAdapter.Options = {},
  ) {
    this.app = fastify({ logger: options.logger ?? false })
    this.app.register(fastifyCors, {
      origin:
        options.corsOrigins && options.corsOrigins.length > 0
          ? options.corsOrigins
          : true,
      methods: [...HttpRestServer.AcceptedMethodsList],
    })
    // JSON inválido, corpo grande demais etc. chegam aqui antes do handler.
    this.app.setErrorHandler((error: any, _request, reply) => {
      const status =
        typeof error.statusCode === 'number' && error.statusCode < 500
          ? error.statusCode
          : 500
      if (status >= 500) this.app.log.error(error)
      reply.status(status).send({
        code: status >= 500 ? 'SERVER_ERROR' : 'BAD_REQUEST',
        message:
          status >= 500 ? 'Erro interno do servidor' : 'Requisição inválida',
      })
    })
  }

  register(
    method: HttpRestServer.AcceptedMethods,
    url: string,
    callback: (
      request: HttpRestServer.Request,
    ) => Promise<HttpRestServer.Response>,
    options: HttpRestServer.RouteOptions = {},
  ): void {
    const authenticated = options.authenticated ?? true
    this.app.route({
      method,
      url,
      handler: async (request, reply) => {
        const input: HttpRestServer.Request = {
          params: request.params,
          body: request.body ?? {},
          query: request.query ?? {},
        }
        try {
          if (authenticated) {
            const user = await this.authenticate(request)
            if (!user) {
              reply.status(HttpRestServer.StatusCode.Unauthorized).send({
                code: 'UNAUTHORIZED_ERROR',
                message: 'Faça login para continuar',
              })
              return
            }
            input.user = user
          }
          const output = await callback(input)
          reply.status(output.statusCode).send(output.body)
        } catch (error: any) {
          const response = ErrorMapper.toRestResponse(error)
          if (response.statusCode >= 500) request.log.error(error)
          reply.status(response.statusCode).send(response.body)
        }
      },
    })
  }

  private async authenticate(
    request: FastifyRequest,
  ): Promise<HttpRestServer.AuthenticatedUser | undefined> {
    const header = request.headers.authorization
    if (!header?.startsWith('Bearer ')) return undefined
    return this.tokenManager.verify(header.slice('Bearer '.length).trim())
  }

  async listen(port: number): Promise<void> {
    await this.app.listen({ port, host: '0.0.0.0' })
    console.log(`Servidor rodando com fastify em http://localhost:${port}`)
  }

  async close(): Promise<void> {
    await this.app.close()
  }
}

export namespace FastifyAdapter {
  export type Options = {
    /** Origens liberadas no CORS; vazio libera qualquer origem. */
    corsOrigins?: string[]
    logger?: boolean
  }
}
