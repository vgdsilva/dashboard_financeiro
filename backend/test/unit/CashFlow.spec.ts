import { CashFlow } from '@domain/services/CashFlow.ts'
import { YearMonth } from '@domain/values/YearMonth.ts'

const categories: CashFlow.CategoryInfo[] = [
  {
    categoryId: 'salario',
    name: 'Salário',
    type: 'entrada',
    color: null,
    sortOrder: 0,
    active: true,
  },
  {
    categoryId: 'cartao',
    name: 'Cartão',
    type: 'saida',
    color: null,
    sortOrder: 0,
    active: true,
  },
  {
    categoryId: 'antiga',
    name: 'Antiga',
    type: 'saida',
    color: null,
    sortOrder: 1,
    active: false,
  },
]

test('Deve calcular entradas, saídas e saldos como a planilha', () => {
  const output = CashFlow.calculate({
    from: YearMonth.parse('2025-11'),
    to: YearMonth.parse('2026-02'),
    categories,
    monthlyTotals: [
      { categoryId: 'salario', month: '2025-01', amountCents: 100_00 },
      { categoryId: 'salario', month: '2025-11', amountCents: 3000_00 },
      { categoryId: 'cartao', month: '2025-11', amountCents: 1000_00 },
      { categoryId: 'salario', month: '2025-12', amountCents: 3000_00 },
      { categoryId: 'cartao', month: '2026-01', amountCents: 500_50 },
    ],
    balanceBeforeCents: 50_00,
  })

  expect(output.meses).toEqual(['2025-11', '2025-12', '2026-01', '2026-02'])
  expect(output.entradas).toEqual([3000, 3000, 0, 0])
  expect(output.saidas).toEqual([1000, 0, 500.5, 0])
  expect(output.saldoMes).toEqual([2000, 3000, -500.5, 0])
  // janeiro/2025 (100) entra no acumulado do ano de 2025 e zera em janeiro/2026
  expect(output.saldoAcumuladoAno).toEqual([2100, 5100, -500.5, -500.5])
  // 50 de antes de 2025 + 100 de janeiro
  expect(output.saldoInicial).toBe(150)
  expect(output.saldoAcumuladoTotal).toEqual([2150, 5150, 4649.5, 4649.5])
  expect(output.totalEntradas).toBe(6000)
  expect(output.totalSaidas).toBe(1500.5)
  expect(output.saldoPeriodo).toBe(4499.5)
})

test('Deve listar entradas antes de saídas e esconder categoria inativa sem valores', () => {
  const output = CashFlow.calculate({
    from: YearMonth.parse('2026-01'),
    to: YearMonth.parse('2026-01'),
    categories: [...categories].reverse(),
    monthlyTotals: [],
    balanceBeforeCents: 0,
  })
  expect(output.linhas.map((l) => l.categoriaId)).toEqual(['salario', 'cartao'])
})

test('Deve manter categoria inativa que tem valores no período', () => {
  const output = CashFlow.calculate({
    from: YearMonth.parse('2026-01'),
    to: YearMonth.parse('2026-02'),
    categories,
    monthlyTotals: [
      { categoryId: 'antiga', month: '2026-02', amountCents: 10_00 },
    ],
    balanceBeforeCents: 0,
  })
  expect(
    output.linhas.find((l) => l.categoriaId === 'antiga')?.valores,
  ).toEqual([0, 10])
})

test('Não deve aceitar período invertido ou maior que 60 meses', () => {
  const base = { categories, monthlyTotals: [], balanceBeforeCents: 0 }
  expect(() =>
    CashFlow.calculate({
      ...base,
      from: YearMonth.parse('2026-02'),
      to: YearMonth.parse('2026-01'),
    }),
  ).toThrow('O mês inicial deve ser anterior ao final')
  expect(() =>
    CashFlow.calculate({
      ...base,
      from: YearMonth.parse('2020-01'),
      to: YearMonth.parse('2025-01'),
    }),
  ).toThrow('no máximo 60 meses')
})
