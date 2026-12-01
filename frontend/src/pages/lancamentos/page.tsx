import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus, Repeat, Trash2 } from 'lucide-react'
import type { CategoryType, RecurrenceScope, Transaction, TransactionFilter } from '@/api/types'
import { ColorDot, TypeLabel } from '@/components/category-badge'
import { ErrorMessage, SuccessMessage } from '@/components/feedback'
import { PageHeader } from '@/components/page-header'
import { ScopeOptions } from '@/components/transactions/scope-options'
import { TransactionFormDialog } from '@/components/transactions/transaction-form-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCategories, useRemoveTransaction, useTransactions } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate, todayIso } from '@/lib/format'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 50
const ALL = 'todos'

/** "2026-03" → primeiro e último dia do mês. */
function monthRange(month: string): { de?: string; ate?: string } {
  if (!month) return {}
  const [y, m] = month.split('-').map(Number)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return { de: `${month}-01`, ate: `${month}-${String(last).padStart(2, '0')}` }
}

export default function TransactionsPage() {
  const { t } = useTranslation()
  const [month, setMonth] = useState(todayIso().slice(0, 7))
  const [type, setType] = useState<CategoryType | typeof ALL>(ALL)
  const [categoryId, setCategoryId] = useState(ALL)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | undefined>()
  const [deleting, setDeleting] = useState<Transaction | undefined>()
  const [deleteScope, setDeleteScope] = useState<RecurrenceScope>('unico')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const filter: TransactionFilter = useMemo(
    () => ({
      ...monthRange(month),
      tipo: type === ALL ? undefined : type,
      categoriaId: categoryId === ALL ? undefined : categoryId,
      busca: search.trim() || undefined,
      pagina: page,
      tamanhoPagina: PAGE_SIZE,
    }),
    [month, type, categoryId, search, page],
  )
  const { data, isLoading, isFetching, error: loadError } = useTransactions(filter)
  const { data: categories = [] } = useCategories()
  const remove = useRemoveTransaction()

  const resetPage =
    <T,>(setter: (v: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      const result = await remove.mutateAsync({
        id: deleting.id,
        scope: deleting.recorrenciaId ? deleteScope : 'unico',
      })
      setSuccess(t('transactions.deleted', { count: result.removidos }))
      setError(null)
    } catch (err) {
      setError(getApiErrorMessage(err, t('common.genericError')))
      setSuccess(null)
    } finally {
      setDeleting(undefined)
    }
  }

  const items = data?.itens ?? []
  const total = data?.total ?? 0
  const balance = (data?.totalEntradas ?? 0) - (data?.totalSaidas ?? 0)
  const visibleCategories = categories.filter((c) => type === ALL || c.tipo === type)

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={t('transactions.title')}
        subtitle={t('transactions.subtitle')}
        actions={
          <Button
            onClick={() => {
              setEditing(undefined)
              setFormOpen(true)
            }}
          >
            <Plus /> {t('transactions.new')}
          </Button>
        }
      />

      <Card className="mb-4 mesh-card">
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="filtro-mes">{t('transactions.month')}</Label>
            <Input id="filtro-mes" type="month" value={month} onChange={(e) => resetPage(setMonth)(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="filtro-tipo">{t('transactions.type')}</Label>
            <Select
              value={type}
              onValueChange={(v) => {
                resetPage(setType)(v as CategoryType | typeof ALL)
                setCategoryId(ALL)
              }}
            >
              <SelectTrigger id="filtro-tipo" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t('common.all')}</SelectItem>
                <SelectItem value="entrada">{t('common.incomes')}</SelectItem>
                <SelectItem value="saida">{t('common.expenses')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="filtro-categoria">{t('transactions.category')}</Label>
            <Select value={categoryId} onValueChange={resetPage(setCategoryId)}>
              <SelectTrigger id="filtro-categoria" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t('transactions.allCategories')}</SelectItem>
                {visibleCategories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <ColorDot color={c.cor} />
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="filtro-busca">{t('transactions.search')}</Label>
            <Input
              id="filtro-busca"
              type="search"
              value={search}
              onChange={(e) => resetPage(setSearch)(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Summary label={t('common.incomes')} value={data?.totalEntradas ?? 0} marker="bg-income" />
        <Summary label={t('common.expenses')} value={data?.totalSaidas ?? 0} marker="bg-expense" />
        <Summary label={t('transactions.balance')} value={balance} />
      </div>

      <div className="mb-4 space-y-2">
        <ErrorMessage message={error ?? (loadError ? getApiErrorMessage(loadError, t('common.genericError')) : null)} />
        <SuccessMessage message={success} />
      </div>

      <Card className={cn('mesh-card py-0', isFetching && 'opacity-80')}>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{t('transactions.date')}</TableHead>
                <TableHead>{t('transactions.description')}</TableHead>
                <TableHead>{t('transactions.category')}</TableHead>
                <TableHead className="text-right">{t('transactions.amountColumn')}</TableHead>
                <TableHead className="w-24 pr-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5} className="px-4">
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    {t('transactions.empty')}
                  </TableCell>
                </TableRow>
              )}
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4 tabular-nums">{formatDate(item.data)}</TableCell>
                  <TableCell className="max-w-64 truncate">
                    <span className="inline-flex items-center gap-2">
                      {item.descricao ?? <span className="text-muted-foreground">—</span>}
                      {item.recorrenciaId && (
                        <Badge variant="outline" className="gap-1 font-normal">
                          <Repeat className="size-3" />
                          {t('transactions.recurrence', {
                            index: item.recorrenciaIndice,
                            total: item.recorrenciaTotal,
                          })}
                        </Badge>
                      )}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex flex-col">
                      <span className="inline-flex items-center gap-2">
                        <ColorDot color={item.categoriaCor} />
                        {item.categoriaNome}
                      </span>
                      <TypeLabel type={item.tipo} />
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCurrency(item.tipo === 'saida' ? -item.valor : item.valor)}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('common.edit')}
                      onClick={() => {
                        setEditing(item)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('common.delete')}
                      onClick={() => {
                        setDeleteScope('unico')
                        setDeleting(item)
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-end gap-3 text-sm text-muted-foreground">
          <span>
            {t('transactions.pageInfo', {
              from: (page - 1) * PAGE_SIZE + 1,
              to: Math.min(page * PAGE_SIZE, total),
              total,
            })}
          </span>
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            {t('transactions.previousPage')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page * PAGE_SIZE >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            {t('transactions.nextPage')}
          </Button>
        </div>
      )}

      <TransactionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        transaction={editing}
        onSaved={(count) => {
          setSuccess(count > 1 && !editing ? t('transactions.savedMany', { count }) : t('transactions.saved'))
          setError(null)
        }}
      />

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('transactions.deleteTitle')}</DialogTitle>
            <DialogDescription>
              {deleting &&
                t('transactions.deleteConfirm', {
                  amount: formatCurrency(deleting.valor),
                  date: formatDate(deleting.data),
                })}
            </DialogDescription>
          </DialogHeader>
          {deleting?.recorrenciaId && (
            <ScopeOptions name="escopo-exclusao" value={deleteScope} onChange={setDeleteScope} />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(undefined)}>
              {t('common.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={remove.isPending}>
              {t('common.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Summary({ label, value, marker }: { label: string; value: number; marker?: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        {marker && <span aria-hidden className={cn('size-2.5 rounded-full', marker)} />}
        {label}
      </p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{formatCurrency(value)}</p>
    </div>
  )
}
