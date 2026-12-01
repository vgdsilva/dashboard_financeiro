import { GetCurrentUser } from '@application/usecases/GetCurrentUser.ts'
import { Login } from '@application/usecases/Login.ts'
import { RegisterUser } from '@application/usecases/RegisterUser.ts'
import { currentUserId, HttpRestServer } from '@infra/http/HttpRestServer.ts'

export class AuthRestController {
  constructor(
    private httpServer: HttpRestServer,
    private registerUser: RegisterUser,
    private login: Login,
    private getCurrentUser: GetCurrentUser,
  ) {
    this.httpServer.register(
      'POST',
      '/api/auth/cadastro',
      async (request) => {
        const output = await this.registerUser.execute({ ...request.body })
        return { statusCode: HttpRestServer.StatusCode.Created, body: output }
      },
      { authenticated: false },
    )
    this.httpServer.register(
      'POST',
      '/api/auth/login',
      async (request) => {
        const output = await this.login.execute({ ...request.body })
        return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
      },
      { authenticated: false },
    )
    this.httpServer.register('GET', '/api/auth/me', async (request) => {
      const output = await this.getCurrentUser.execute({
        userId: currentUserId(request),
      })
      return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
    })
  }
}
