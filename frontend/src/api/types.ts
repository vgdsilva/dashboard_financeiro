export type CategoryType = 'entrada' | 'saida'

export type User = {
  id: string
  nome: string
  email: string
}

export type AuthResponse = {
  token: string
  expiraEm: string
  usuario: User
}

export type Category = {
  id: string
  nome: string
  tipo: CategoryType
  cor: string | null
  ordem: number
  ativa: boolean
}

export type CategoryInput = {
  nome: string
  tipo: CategoryType
  cor: string | null
  ativa: boolean
}

export type Transaction = {
  id: string
  data: string
  valor: number
  descricao: string | null
  categoriaId: string
  categoriaNome: string
  tipo: CategoryType
  categoriaCor: string | null
  recorrenciaId: string | null
  recorrenciaIndice: number | null
  recorrenciaTotal: number | null
}

export type TransactionInput = {
  data: string
  valor: number
  categoriaId: string
  descricao: string | null
  repetirMeses?: number
}

export type TransactionFilter = {
  de?: string
  ate?: string
  categoriaId?: string
  tipo?: CategoryType
  busca?: string
  pagina?: number
  tamanhoPagina?: number
}

export type TransactionPage = {
  itens: Transaction[]
  total: number
  pagina: number
  tamanhoPagina: number
  totalEntradas: number
  totalSaidas: number
}

/** Quais lançamentos de uma repetição a alteração ou exclusão atinge. */
export type RecurrenceScope = 'unico' | 'futuros' | 'todos'

export type CashFlowRow = {
  categoriaId: string
  nome: string
  tipo: CategoryType
  cor: string | null
  valores: number[]
  total: number
}

export type CashFlow = {
  meses: string[]
  saldoInicial: number
  linhas: CashFlowRow[]
  entradas: number[]
  saidas: number[]
  saldoMes: number[]
  saldoAcumuladoAno: number[]
  saldoAcumuladoTotal: number[]
  totalEntradas: number
  totalSaidas: number
  saldoPeriodo: number
}
