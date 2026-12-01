import { CreateTransaction } from '@application/usecases/CreateTransaction.ts'
import { ListTransactions } from '@application/usecases/ListTransactions.ts'
import { RemoveTransaction } from '@application/usecases/RemoveTransaction.ts'
import { UpdateTransaction } from '@application/usecases/UpdateTransaction.ts'
import { currentUserId, HttpRestServer } from '@infra/http/HttpRestServer.ts'

export class TransactionRestController {
  constructor(
    private httpServer: HttpRestServer,
    private listTransactions: ListTransactions,
    private createTransaction: CreateTransaction,
    private updateTransaction: UpdateTransaction,
    private removeTransaction: RemoveTransaction,
  ) {
    this.httpServer.register('GET', '/api/lancamentos', async (request) => {
      const output = await this.listTransactions.execute({
        ...request.query,
        userId: currentUserId(request),
      })
      return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
    })
    this.httpServer.register('POST', '/api/lancamentos', async (request) => {
      const output = await this.createTransaction.execute({
        ...request.body,
        userId: currentUserId(request),
      })
      return { statusCode: HttpRestServer.StatusCode.Created, body: output }
    })
    this.httpServer.register('PUT', '/api/lancamentos/:id', async (request) => {
      const output = await this.updateTransaction.execute({
        ...request.body,
        userId: currentUserId(request),
        id: request.params.id,
        escopo: request.query?.escopo,
      })
      return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
    })
    this.httpServer.register(
      'DELETE',
      '/api/lancamentos/:id',
      async (request) => {
        const output = await this.removeTransaction.execute({
          userId: currentUserId(request),
          id: request.params.id,
          escopo: request.query?.escopo,
        })
        return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
      },
    )
  }
}
