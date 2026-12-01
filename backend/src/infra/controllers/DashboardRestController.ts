import { GetCashFlow } from '@application/usecases/GetCashFlow.ts'
import { currentUserId, HttpRestServer } from '@infra/http/HttpRestServer.ts'

export class DashboardRestController {
  constructor(
    private httpServer: HttpRestServer,
    private getCashFlow: GetCashFlow,
  ) {
    this.httpServer.register(
      'GET',
      '/api/dashboard/fluxo-de-caixa',
      async (request) => {
        const output = await this.getCashFlow.execute({
          userId: currentUserId(request),
          de: request.query?.de,
          ate: request.query?.ate,
        })
        return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
      },
    )
    this.httpServer.register(
      'GET',
      '/health',
      async () => ({
        statusCode: HttpRestServer.StatusCode.Ok,
        body: { status: 'ok' },
      }),
      { authenticated: false },
    )
  }
}
