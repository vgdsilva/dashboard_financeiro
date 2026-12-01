import { Money } from '@domain/values/Money.ts'

test('Deve converter reais para centavos sem erro de arredondamento', () => {
  expect(Money.fromReais(0.1 + 0.2).getCents()).toBe(30)
  expect(Money.fromReais(3017.56).getCents()).toBe(301756)
  expect(Money.fromReais('1600').toReais()).toBe(1600)
})

test.each([0, -10, 1.234, 'abc', null, Infinity])(
  'Não deve aceitar o valor %s',
  (value) => {
    expect(() => Money.fromReais(value)).toThrow()
  },
)
