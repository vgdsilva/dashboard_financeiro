import { CreateCategory } from '@application/usecases/CreateCategory.ts'
import { CreateTransaction } from '@application/usecases/CreateTransaction.ts'
import { ListCategories } from '@application/usecases/ListCategories.ts'
import { RemoveCategory } from '@application/usecases/RemoveCategory.ts'
import { UpdateCategory } from '@application/usecases/UpdateCategory.ts'

import {
  CategoryRepositoryFake,
  TransactionRepositoryFake,
} from '../../mocks/InMemoryRepositories.ts'

let categories: CategoryRepositoryFake
let transactions: TransactionRepositoryFake
let create: CreateCategory
const userId = 'user-1'

beforeEach(() => {
  categories = new CategoryRepositoryFake()
  transactions = new TransactionRepositoryFake(categories)
  create = new CreateCategory(categories)
})

test('Deve criar categorias com ordem sequencial por tipo e listar filtrando', async () => {
  const a = await create.execute({ userId, nome: 'Mercado', tipo: 'saida' })
  const b = await create.execute({
    userId,
    nome: 'Farmácia',
    tipo: 'saida',
    cor: '#00aa00',
  })
  await create.execute({ userId, nome: 'Freela', tipo: 'entrada' })
  expect([a.ordem, b.ordem]).toEqual([0, 1])
  expect(b.cor).toBe('#00AA00')
  const list = await new ListCategories(categories).execute({
    userId,
    tipo: 'saida',
  })
  expect(list.map((c) => c.nome)).toEqual(['Mercado', 'Farmácia'])
  expect(
    await new ListCategories(categories).execute({ userId: 'outro' }),
  ).toEqual([])
})

test('Não deve repetir nome no mesmo tipo', async () => {
  await create.execute({ userId, nome: 'Mercado', tipo: 'saida' })
  await expect(
    create.execute({ userId, nome: 'mercado', tipo: 'saida' }),
  ).rejects.toThrow('Já existe uma categoria')
  await expect(
    create.execute({ userId, nome: 'Mercado', tipo: 'entrada' }),
  ).resolves.toBeTruthy()
})

test('Deve atualizar, desativar e bloquear troca de tipo com lançamentos', async () => {
  const category = await create.execute({
    userId,
    nome: 'Mercado',
    tipo: 'saida',
  })
  const update = new UpdateCategory(categories, transactions)
  const updated = await update.execute({
    userId,
    id: category.id,
    nome: 'Supermercado',
    ativa: false,
  })
  expect(updated).toMatchObject({ nome: 'Supermercado', ativa: false })

  await update.execute({ userId, id: category.id, ativa: true })
  await new CreateTransaction(categories, transactions).execute({
    userId,
    data: '2026-01-10',
    valor: 10,
    categoriaId: category.id,
  })
  await expect(
    update.execute({ userId, id: category.id, tipo: 'entrada' }),
  ).rejects.toThrow('Não é possível mudar o tipo')
})

test('Deve remover categoria sem lançamentos e recusar com lançamentos', async () => {
  const remove = new RemoveCategory(categories, transactions)
  const empty = await create.execute({ userId, nome: 'Vazia', tipo: 'saida' })
  await remove.execute({ userId, id: empty.id })
  expect(await categories.findById(userId, empty.id)).toBeUndefined()

  const used = await create.execute({ userId, nome: 'Usada', tipo: 'saida' })
  await new CreateTransaction(categories, transactions).execute({
    userId,
    data: '2026-01-10',
    valor: 5,
    categoriaId: used.id,
  })
  await expect(remove.execute({ userId, id: used.id })).rejects.toThrow(
    'A categoria tem lançamentos',
  )
  await expect(
    remove.execute({ userId: 'outro', id: used.id }),
  ).rejects.toThrow('Categoria não encontrada')
})
