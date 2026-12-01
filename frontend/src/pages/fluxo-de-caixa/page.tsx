import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CashFlowRow, CategoryType } from '@/api/types'
import { ColorDot } from '@/components/category-badge'
import { ErrorMessage } from '@/components/feedback'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { YearPicker } from '@/components/year-picker'
import { useCashFlow } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatMonth } from '@/lib/format'
import { cn } from '@/lib/utils'

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

/** Célula de valor: vazia quando zero (como a planilha), vermelha quando negativa. */
function Amount({ value, strong }: { value: number; strong?: boolean }) {
  if (value === 0) return <span className="text-muted-foreground/50">–</span>
  return (
    <span className={cn('tabular-nums', value < 0 && 'text-destructive', strong && 'font-semibold')}>
      {formatCurrency(value)}
    </span>
  )
}

export default function CashFlowPage() {
  const { t } = useTranslation()
  const [year, setYear] = useState(new Date().getFullYear())
  const [hideEmpty, setHideEmpty] = useState(true)
  const { data, isLoading, error } = useCashFlow(`${year}-01`, `${year}-12`)

  const rowsOf = (type: CategoryType): CashFlowRow[] =>
    (data?.linhas ?? []).filter((r) => r.tipo === type && (!hideEmpty || r.total !== 0))

  const cell = 'border-b px-3 py-2 text-right whitespace-nowrap'
  const stickyCell = 'sticky left-0 z-10 border-b bg-card px-3 py-2 text-left whitespace-nowrap'

  const section = (type: CategoryType, title: string, totals: number[]) => {
    const rows = rowsOf(type)
    return (
      <>
        <tr className="bg-muted/60">
          <th
            colSpan={(data?.meses.length ?? 0) + 2}
            className="sticky left-0 border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {title}
          </th>
        </tr>
        {rows.map((row) => (
          <tr key={row.categoriaId} className="hover:bg-accent/40">
            <th scope="row" className={cn(stickyCell, 'font-normal')}>
              <span className="inline-flex items-center gap-2">
                <ColorDot color={row.cor} />
                {row.nome}
              </span>
            </th>
            {row.valores.map((v, i) => (
              <td key={i} className={cell}>
                <Amount value={v} />
              </td>
            ))}
            <td className={cn(cell, 'bg-muted/30')}>
              <Amount value={row.total} strong />
            </td>
          </tr>
        ))}
        <tr className="font-semibold">
          <th scope="row" className={cn(stickyCell, 'bg-muted')}>
            {title}
          </th>
          {totals.map((v, i) => (
            <td key={i} className={cn(cell, 'bg-muted')}>
              <Amount value={v} strong />
            </td>
          ))}
          <td className={cn(cell, 'bg-muted')}>
            <Amount value={sum(totals)} strong />
          </td>
        </tr>
      </>
    )
  }

  const summaryRow = (label: string, values: number[], total?: number) => (
    <tr>
      <th scope="row" className={cn(stickyCell, 'font-semibold')}>
        {label}
      </th>
      {values.map((v, i) => (
        <td key={i} className={cell}>
          <Amount value={v} strong />
        </td>
      ))}
      <td className={cn(cell, 'bg-muted/30')}>{total !== undefined && <Amount value={total} strong />}</td>
    </tr>
  )

  return (
    <div className="mx-auto max-w-[100rem]">
      <PageHeader
        title={t('cashFlow.title')}
        subtitle={t('cashFlow.subtitle')}
        actions={
          <>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={hideEmpty}
                onChange={(e) => setHideEmpty(e.target.checked)}
              />
              {t('cashFlow.hideEmpty')}
            </label>
            <YearPicker year={year} onChange={setYear} />
          </>
        }
      />
      <ErrorMessage message={error ? getApiErrorMessage(error, t('common.genericError')) : null} />

      {isLoading || !data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            {t('cashFlow.openingBalance', { year, amount: formatCurrency(data.saldoInicial) })}
          </p>
          <Card className="py-0">
            <CardContent className="overflow-x-auto px-0">
              <table className="w-full border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    <th scope="col" className={cn(stickyCell, 'z-20 font-medium text-muted-foreground')}>
                      {t('cashFlow.category')}
                    </th>
                    {data.meses.map((m) => (
                      <th key={m} scope="col" className={cn(cell, 'font-medium text-muted-foreground')}>
                        {formatMonth(m)}
                      </th>
                    ))}
                    <th scope="col" className={cn(cell, 'bg-muted/30 font-medium text-muted-foreground')}>
                      {t('cashFlow.total')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {section('entrada', t('common.incomes'), data.entradas)}
                  {section('saida', t('common.expenses'), data.saidas)}
                  <tr>
                    <td colSpan={data.meses.length + 2} className="h-3" />
                  </tr>
                  {summaryRow(t('cashFlow.monthBalance'), data.saldoMes, data.saldoPeriodo)}
                  {summaryRow(t('cashFlow.yearBalance'), data.saldoAcumuladoAno)}
                  {summaryRow(t('cashFlow.totalBalance'), data.saldoAcumuladoTotal)}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
