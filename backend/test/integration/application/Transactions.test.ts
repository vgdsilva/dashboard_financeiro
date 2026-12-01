import { CreateCategory } from '@application/usecases/CreateCategory.ts'
import { CreateTransaction } from '@application/usecases/CreateTransaction.ts'
import { GetCashFlow } from '@application/usecases/GetCashFlow.ts'
import { ListTransactions } from '@application/usecases/ListTransactions.ts'
import { RemoveTransaction } from '@application/usecases/RemoveTransaction.ts'
import { UpdateTransaction } from '@application/usecases/UpdateTransaction.ts'

import {
  CategoryRepositoryFake,
  TransactionRepositoryFake,
} from '../../mocks/InMemoryRepositories.ts'

let categories: CategoryRepositoryFake
let transactions: TransactionRepositoryFake
let create: CreateTransaction
let salaryId: string
let cardId: string
const userId = 'user-1'

beforeEach(async () => {
  categories = new CategoryRepositoryFake()
  transactions = new TransactionRepositoryFake(categories)
  create = new CreateTransaction(categories, transactions)
  const createCategory = new CreateCategory(categories)
  salaryId = (
    await createCategory.execute({ userId, nome: 'Salário', tipo: 'entrada' })
  ).id
  cardId = (
    await createCategory.execute({ userId, nome: 'Cartão', tipo: 'saida' })
  ).id
})

test('Deve criar um lançamento avulso', async () => {
  const [output] = await create.execute({
    userId,
    data: '2026-03-05',
    valor: 950,
    categoriaId: cardId,
    descricao: ' Fatura ',
  })
  expect(output).toMatchObject({
    data: '2026-03-05',
    valor: 950,
    descricao: 'Fatura',
    tipo: 'saida',
    recorrenciaId: null,
  })
})

test('Deve criar lançamentos mensais repetidos', async () => {
  const output = await create.execute({
    userId,
    data: '2025-11-30',
    valor: 3326.83,
    categoriaId: salaryId,
    repetirMeses: 4,
  })
  expect(output.map((t) => t.data)).toEqual([
    '2025-11-30',
    '2025-12-30',
    '2026-01-30',
    '2026-02-28',
  ])
  expect(new Set(output.map((t) => t.recorrenciaId)).size).toBe(1)
  expect(output.map((t) => t.recorrenciaIndice)).toEqual([1, 2, 3, 4])
})

test('Não deve lançar em categoria inativa, de outro usuário ou com valor inválido', async () => {
  const category = await categories.findById(userId, cardId)
  category!.deactivate()
  await expect(
    create.execute({
      userId,
      data: '2026-01-01',
      valor: 10,
      categoriaId: cardId,
    }),
  ).rejects.toThrow('inativa')
  await expect(
    create.execute({
      userId: 'outro',
      data: '2026-01-01',
      valor: 10,
      categoriaId: salaryId,
    }),
  ).rejects.toThrow('Categoria não encontrada')
  await expect(
    create.execute({
      userId,
      data: '2026-01-01',
      valor: -1,
      categoriaId: salaryId,
    }),
  ).rejects.toThrow('maior que zero')
  await expect(
    create.execute({
      userId,
      data: '2026-02-30',
      valor: 1,
      categoriaId: salaryId,
    }),
  ).rejects.toThrow('Data inválida')
})

test('Deve alterar só um lançamento ou os próximos da repetição', async () => {
  const series = await create.execute({
    userId,
    data: '2026-01-10',
    valor: 100,
    categoriaId: cardId,
    repetirMeses: 4,
  })
  const update = new UpdateTransaction(categories, transactions)

  await update.execute({
    userId,
    id: series[0].id,
    data: '2026-01-12',
    valor: 120,
    categoriaId: cardId,
  })
  expect(
    (await transactions.findById(userId, series[0].id))?.getAmount().toReais(),
  ).toBe(120)
  expect(
    (await transactions.findById(userId, series[1].id))?.getAmount().toReais(),
  ).toBe(100)

  const result = await update.execute({
    userId,
    id: series[2].id,
    data: series[2].data,
    valor: 150,
    categoriaId: cardId,
    escopo: 'futuros',
  })
  expect(result.atualizados).toBe(2)
  const values = (
    await transactions.findByRecurrence(userId, series[0].recorrenciaId!)
  ).map((t) => t.getAmount().toReais())
  expect(values).toEqual([120, 100, 150, 150])
})

test('Deve remover um lançamento, os próximos ou toda a repetição', async () => {
  const series = await create.execute({
    userId,
    data: '2026-01-10',
    valor: 100,
    categoriaId: cardId,
    repetirMeses: 5,
  })
  const remove = new RemoveTransaction(transactions)
  expect(await remove.execute({ userId, id: series[0].id })).toEqual({
    removidos: 1,
  })
  expect(
    await remove.execute({ userId, id: series[3].id, escopo: 'futuros' }),
  ).toEqual({ removidos: 2 })
  expect(
    await remove.execute({ userId, id: series[1].id, escopo: 'todos' }),
  ).toEqual({ removidos: 2 })
  expect(transactions.transactions).toHaveLength(0)
  await expect(remove.execute({ userId, id: series[1].id })).rejects.toThrow(
    'Lançamento não encontrado',
  )
})

test('Deve listar com totais por tipo e montar o fluxo de caixa', async () => {
  await create.execute({
    userId,
    data: '2026-01-05',
    valor: 3000,
    categoriaId: salaryId,
    repetirMeses: 2,
  })
  await create.execute({
    userId,
    data: '2026-01-20',
    valor: 1000.5,
    categoriaId: cardId,
  })
  await create.execute({
    userId,
    data: '2025-06-01',
    valor: 200,
    categoriaId: salaryId,
  })

  const page = await new ListTransactions(transactions).execute({
    userId,
    de: '2026-01-01',
    ate: '2026-01-31',
  })
  expect(page).toMatchObject({
    total: 2,
    totalEntradas: 3000,
    totalSaidas: 1000.5,
  })

  const cashFlow = await new GetCashFlow(categories, transactions).execute({
    userId,
    de: '2026-01',
    ate: '2026-03',
  })
  expect(cashFlow.saldoInicial).toBe(200)
  expect(cashFlow.saldoMes).toEqual([1999.5, 3000, 0])
  expect(cashFlow.saldoAcumuladoTotal).toEqual([2199.5, 5199.5, 5199.5])
})

test('Fluxo de caixa sem período usa o ano corrente', async () => {
  const output = await new GetCashFlow(
    categories,
    transactions,
    () => new Date(2026, 5, 1),
  ).execute({ userId })
  expect(output.meses[0]).toBe('2026-01')
  expect(output.meses).toHaveLength(12)
})
