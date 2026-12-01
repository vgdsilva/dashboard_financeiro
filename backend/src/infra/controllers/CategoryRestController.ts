import { CreateCategory } from '@application/usecases/CreateCategory.ts'
import { ListCategories } from '@application/usecases/ListCategories.ts'
import { RemoveCategory } from '@application/usecases/RemoveCategory.ts'
import { UpdateCategory } from '@application/usecases/UpdateCategory.ts'
import { currentUserId, HttpRestServer } from '@infra/http/HttpRestServer.ts'

export class CategoryRestController {
  constructor(
    private httpServer: HttpRestServer,
    private listCategories: ListCategories,
    private createCategory: CreateCategory,
    private updateCategory: UpdateCategory,
    private removeCategory: RemoveCategory,
  ) {
    this.httpServer.register('GET', '/api/categorias', async (request) => {
      const output = await this.listCategories.execute({
        userId: currentUserId(request),
        tipo: request.query?.tipo,
        ativa: request.query?.ativa,
      })
      return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
    })
    this.httpServer.register('POST', '/api/categorias', async (request) => {
      const output = await this.createCategory.execute({
        ...request.body,
        userId: currentUserId(request),
      })
      return { statusCode: HttpRestServer.StatusCode.Created, body: output }
    })
    this.httpServer.register('PUT', '/api/categorias/:id', async (request) => {
      const output = await this.updateCategory.execute({
        ...request.body,
        userId: currentUserId(request),
        id: request.params.id,
      })
      return { statusCode: HttpRestServer.StatusCode.Ok, body: output }
    })
    this.httpServer.register(
      'DELETE',
      '/api/categorias/:id',
      async (request) => {
        await this.removeCategory.execute({
          userId: currentUserId(request),
          id: request.params.id,
        })
        return { statusCode: HttpRestServer.StatusCode.NoContent }
      },
    )
  }
}
