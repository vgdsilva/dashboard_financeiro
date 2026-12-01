import { Category } from '@domain/entities/Category.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'

/**
 * Categorias criadas para toda conta nova, tiradas da planilha de fluxo de caixa original.
 * O usuário pode renomear, desativar ou apagar qualquer uma.
 */
const items: [string, CategoryType, string][] = [
  ['Salário', 'entrada', '#16A34A'],
  ['13º salário', 'entrada', '#22C55E'],
  ['Férias', 'entrada', '#4ADE80'],
  ['Vale alimentação', 'entrada', '#0D9488'],
  ['Poupança e rendimentos', 'entrada', '#0891B2'],
  ['Outras entradas', 'entrada', '#65A30D'],
  ['Faculdade', 'saida', '#7C3AED'],
  ['Alimentação', 'saida', '#EA580C'],
  ['Cartão de crédito', 'saida', '#DC2626'],
  ['Parcela do carro', 'saida', '#2563EB'],
  ['Seguro do carro', 'saida', '#3B82F6'],
  ['IPVA', 'saida', '#60A5FA'],
  ['Manutenção do carro', 'saida', '#1D4ED8'],
  ['Combustível', 'saida', '#F59E0B'],
  ['Investimento aposentadoria', 'saida', '#DB2777'],
  ['Outras saídas', 'saida', '#6B7280'],
]

export function defaultCategoriesFor(userId: string): Category[] {
  const order: Record<CategoryType, number> = { entrada: 0, saida: 0 }
  return items.map(([name, type, color]) =>
    Category.create({ userId, name, type, color, sortOrder: order[type]++ }),
  )
}
