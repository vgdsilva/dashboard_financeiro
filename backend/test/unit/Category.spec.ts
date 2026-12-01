import { Category } from '@domain/entities/Category.ts'

test('Deve criar uma categoria normalizando tipo e cor', () => {
  const category = Category.create({
    userId: 'u1',
    name: '  Mercado ',
    type: 'Saída',
    color: '#ea580c',
  })
  expect(category.getName()).toBe('Mercado')
  expect(category.getType()).toBe('saida')
  expect(category.getColor()).toBe('#EA580C')
  expect(category.isActive()).toBe(true)
})

test('Não deve aceitar tipo, nome ou cor inválidos', () => {
  expect(() =>
    Category.create({ userId: 'u1', name: 'X', type: 'outro' }),
  ).toThrow('Tipo de categoria inválido')
  expect(() =>
    Category.create({ userId: 'u1', name: ' ', type: 'entrada' }),
  ).toThrow('Informe o nome')
  expect(() =>
    Category.create({ userId: 'u1', name: 'X', type: 'entrada', color: 'red' }),
  ).toThrow('#RRGGBB')
})
