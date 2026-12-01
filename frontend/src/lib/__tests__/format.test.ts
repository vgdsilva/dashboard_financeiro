import { formatMonth, parseMoney } from '@/lib/format'
import { getApiErrorMessage } from '@/lib/api'

describe('parseMoney', () => {
  it.each([
    ['1.234,56', 1234.56],
    ['1234.56', 1234.56],
    ['R$ 10', 10],
    ['0,5', 0.5],
  ])('converte "%s"', (input, expected) => {
    expect(parseMoney(input)).toBe(expected)
  })

  it.each(['', 'abc', '1,234', '1.2.3'])('recusa "%s"', (input) => {
    expect(parseMoney(input)).toBeNaN()
  })
})

it('formata o mês como nas colunas da planilha', () => {
  expect(formatMonth('2025-03')).toBe('Mar/2025')
})

it('extrai a mensagem de erro da API', () => {
  const error = { response: { data: { code: 'DOMAIN_ERROR', message: 'Valor inválido' } } }
  expect(getApiErrorMessage(error, 'padrão')).toBe('Valor inválido')
  expect(getApiErrorMessage({ response: { data: {} } }, 'padrão')).toBe('padrão')
})
