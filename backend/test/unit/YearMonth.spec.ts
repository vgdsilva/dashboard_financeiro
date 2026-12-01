import { YearMonth } from '@domain/values/YearMonth.ts'

test('Deve navegar entre meses e calcular o último dia', () => {
  const month = YearMonth.parse('2024-02')
  expect(month.lastDay()).toBe('2024-02-29')
  expect(month.addMonths(11).toString()).toBe('2025-01')
  expect(month.addMonths(-2).toString()).toBe('2023-12')
  expect(month.monthsUntil(YearMonth.parse('2025-02'))).toBe(12)
})

test.each(['2024-13', '2024-1', 'abc'])(
  'Não deve aceitar o mês %s',
  (value) => {
    expect(() => YearMonth.parse(value)).toThrow('Mês inválido')
  },
)
