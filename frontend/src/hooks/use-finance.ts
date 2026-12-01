import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import type {
  CashFlow,
  Category,
  CategoryInput,
  RecurrenceScope,
  Transaction,
  TransactionFilter,
  TransactionInput,
  TransactionPage,
  User,
} from '@/api/types'

export const queryKeys = {
  me: ['me'] as const,
  categories: ['categorias'] as const,
  transactions: ['lancamentos'] as const,
  cashFlow: ['fluxo-de-caixa'] as const,
}

/** Remove filtros vazios para não mandar "?busca=" para a API. */
function clean<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as Partial<T>
}

export function useMe() {
  return useQuery<User>({
    queryKey: queryKeys.me,
    queryFn: async () => (await api.get('/api/auth/me')).data,
    staleTime: 5 * 60_000,
  })
}

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: queryKeys.categories,
    queryFn: async () => (await api.get('/api/categorias')).data,
  })
}

export function useTransactions(filter: TransactionFilter) {
  return useQuery<TransactionPage>({
    queryKey: [...queryKeys.transactions, filter],
    queryFn: async () => (await api.get('/api/lancamentos', { params: clean(filter) })).data,
    placeholderData: keepPreviousData,
  })
}

export function useCashFlow(de: string, ate: string) {
  return useQuery<CashFlow>({
    queryKey: [...queryKeys.cashFlow, de, ate],
    queryFn: async () => (await api.get('/api/dashboard/fluxo-de-caixa', { params: { de, ate } })).data,
    placeholderData: keepPreviousData,
  })
}

/** Lançamentos e categorias alimentam o fluxo de caixa: qualquer alteração invalida os três. */
function useInvalidateFinance() {
  const queryClient = useQueryClient()
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions }),
      queryClient.invalidateQueries({ queryKey: queryKeys.cashFlow }),
    ])
  }
}

export function useSaveCategory() {
  const invalidate = useInvalidateFinance()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: CategoryInput }) =>
      id ? (await api.put(`/api/categorias/${id}`, input)).data : (await api.post('/api/categorias', input)).data,
    onSuccess: invalidate,
  })
}

export function useRemoveCategory() {
  const invalidate = useInvalidateFinance()
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/api/categorias/${id}`),
    onSuccess: invalidate,
  })
}

export function useSaveTransaction() {
  const invalidate = useInvalidateFinance()
  return useMutation({
    mutationFn: async ({
      id,
      input,
      scope,
    }: {
      id?: string
      input: TransactionInput
      scope?: RecurrenceScope
    }): Promise<Transaction[] | { atualizados: number }> =>
      id
        ? (await api.put(`/api/lancamentos/${id}`, input, { params: { escopo: scope } })).data
        : (await api.post('/api/lancamentos', input)).data,
    onSuccess: invalidate,
  })
}

export function useRemoveTransaction() {
  const invalidate = useInvalidateFinance()
  return useMutation({
    mutationFn: async ({ id, scope }: { id: string; scope: RecurrenceScope }) =>
      (await api.delete(`/api/lancamentos/${id}`, { params: { escopo: scope } })).data as { removidos: number },
    onSuccess: invalidate,
  })
}
