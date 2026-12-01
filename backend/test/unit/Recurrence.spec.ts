import { Recurrence } from '@domain/services/Recurrence.ts'

test('Deve gerar datas mensais mantendo o dia quando o mês permite', () => {
  expect(Recurrence.monthlyDates('2024-01-31', 4)).toEqual([
    '2024-01-31',
    '2024-02-29',
    '2024-03-31',
    '2024-04-30',
  ])
})

test('Deve virar o ano', () => {
  expect(Recurrence.monthlyDates('2025-11-05', 3)).toEqual([
    '2025-11-05',
    '2025-12-05',
    '2026-01-05',
  ])
})

test.each([0, 121, 1.5, 'abc'])(
  'Não deve aceitar repetir %s meses',
  (value) => {
    expect(() => Recurrence.validateMonths(value)).toThrow(
      'Repetir de 1 a 120 meses',
    )
  },
)

test('Sem repetição informada é 1 mês', () => {
  expect(Recurrence.validateMonths(undefined)).toBe(1)
})
