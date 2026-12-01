import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowDownRight, ArrowUpRight, Plus, Scale, Wallet } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from '@/components/charts/chart-tooltip'
import { ColorDot } from '@/components/category-badge'
import { ErrorMessage } from '@/components/feedback'
import { PageHeader } from '@/components/page-header'
import { TransactionFormDialog } from '@/components/transactions/transaction-form-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { YearPicker } from '@/components/year-picker'
import { useCashFlow, useTransactions } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { formatCompact, formatCurrency, formatDate, formatMonth } from '@/lib/format'

const MAX_CATEGORY_BARS = 7
const axisTick = { fill: 'var(--muted-foreground)', fontSize: 12 }

export default function DashboardPage() {
  const { t } = useTranslation()
  const [year, setYear] = useState(new Date().getFullYear())
  const [formOpen, setFormOpen] = useState(false)
  const { data, isLoading, error } = useCashFlow(`${year}-01`, `${year}-12`)
  const { data: recent } = useTransactions({ de: `${year}-01-01`, ate: `${year}-12-31`, tamanhoPagina: 6 })

  const monthly = useMemo(
    () =>
      (data?.meses ?? []).map((month, i) => ({
        month,
        entradas: data!.entradas[i],
        saidas: data!.saidas[i],
        saldo: data!.saldoAcumuladoTotal[i],
      })),
    [data],
  )

  const byCategory = useMemo(() => {
    const rows = (data?.linhas ?? [])
      .filter((r) => r.tipo === 'saida' && r.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((r) => ({ nome: r.nome, total: r.total }))
    if (rows.length <= MAX_CATEGORY_BARS) return rows
    const head = rows.slice(0, MAX_CATEGORY_BARS - 1)
    const rest = rows.slice(MAX_CATEGORY_BARS - 1).reduce((acc, r) => acc + r.total, 0)
    return [...head, { nome: t('dashboard.other'), total: rest }]
  }, [data, t])

  const hasData = (data?.totalEntradas ?? 0) + (data?.totalSaidas ?? 0) > 0
  const lastBalance = data?.saldoAcumuladoTotal.at(-1) ?? 0

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle', { year })}
        actions={
          <>
            <YearPicker year={year} onChange={setYear} />
            <Button onClick={() => setFormOpen(true)}>
              <Plus /> {t('transactions.new')}
            </Button>
          </>
        }
      />
      <ErrorMessage message={error ? getApiErrorMessage(error, t('common.genericError')) : null} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label={t('dashboard.totalIncome')}
          value={data?.totalEntradas}
          icon={<ArrowUpRight className="size-4 text-income" />}
          loading={isLoading}
        />
        <StatTile
          label={t('dashboard.totalExpense')}
          value={data?.totalSaidas}
          icon={<ArrowDownRight className="size-4 text-expense" />}
          loading={isLoading}
        />
        <StatTile
          label={t('dashboard.yearBalance')}
          value={data?.saldoPeriodo}
          icon={<Scale className="size-4 text-muted-foreground" />}
          loading={isLoading}
        />
        <StatTile
          label={t('dashboard.totalBalance')}
          hint={t('dashboard.totalBalanceHint')}
          value={lastBalance}
          icon={<Wallet className="size-4 text-muted-foreground" />}
          loading={isLoading}
        />
      </div>

      {!isLoading && !hasData ? (
        <Card className="mesh-card">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-lg font-semibold">{t('dashboard.emptyTitle', { year })}</p>
            <p className="text-sm text-muted-foreground">{t('dashboard.emptyText')}</p>
            <Button onClick={() => setFormOpen(true)}>
              <Plus /> {t('dashboard.addFirst')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="mesh-card lg:col-span-2">
            <CardHeader className="flex flex-row items-start justify-between">
              <CardTitle>{t('dashboard.monthlyTitle')}</CardTitle>
              <Button variant="link" size="sm" asChild className="h-auto p-0">
                <Link to="/fluxo-de-caixa">{t('dashboard.showTable')}</Link>
              </Button>
            </CardHeader>
            <CardContent className="h-72">
              {isLoading ? (
                <Skeleton className="h-full w-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly} barGap={2} barCategoryGap="25%">
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(m) => formatMonth(m).slice(0, 3)}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis tickFormatter={formatCompact} tick={axisTick} axisLine={false} tickLine={false} width={48} />
                    <Tooltip
                      cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                      content={<ChartTooltip labelFormatter={(m) => formatMonth(m)} />}
                    />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      height={32}
                      iconType="circle"
                      iconSize={10}
                      formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
                    />
                    <Bar
                      dataKey="entradas"
                      name={t('common.incomes')}
                      fill="var(--color-income)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={18}
                    />
                    <Bar
                      dataKey="saidas"
                      name={t('common.expenses')}
                      fill="var(--color-expense)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="mesh-card">
            <CardHeader>
              <CardTitle>{t('dashboard.byCategoryTitle')}</CardTitle>
              <CardDescription>{year}</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              {isLoading ? (
                <Skeleton className="h-full w-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byCategory} layout="vertical" margin={{ left: 8, right: 16 }}>
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="nome"
                      width={150}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: string) => (v.length > 22 ? `${v.slice(0, 21)}…` : v)}
                    />
                    <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={<ChartTooltip />} />
                    <Bar
                      dataKey="total"
                      name={t('common.expenses')}
                      fill="var(--color-expense)"
                      radius={[0, 4, 4, 0]}
                      maxBarSize={16}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="mesh-card lg:col-span-2">
            <CardHeader>
              <CardTitle>{t('dashboard.balanceTitle')}</CardTitle>
              <CardDescription>{t('dashboard.totalBalanceHint')}</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              {isLoading ? (
                <Skeleton className="h-full w-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly}>
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(m) => formatMonth(m).slice(0, 3)}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={formatCompact}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                      width={48}
                      domain={['auto', 'auto']}
                    />
                    {monthly.some((m) => m.saldo < 0) && (
                      <ReferenceLine y={0} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                    )}
                    <Tooltip
                      cursor={{ stroke: 'var(--muted-foreground)', strokeWidth: 1 }}
                      content={<ChartTooltip labelFormatter={(m) => formatMonth(m)} />}
                    />
                    <Line
                      type="monotone"
                      dataKey="saldo"
                      name={t('dashboard.totalBalance')}
                      stroke="var(--color-balance)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: 'var(--color-balance)', stroke: 'var(--card)', strokeWidth: 2 }}
                      activeDot={{ r: 5, stroke: 'var(--card)', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="mesh-card">
            <CardHeader className="flex flex-row items-start justify-between">
              <CardTitle>{t('dashboard.recentTitle')}</CardTitle>
              <Button variant="link" size="sm" asChild className="h-auto p-0">
                <Link to="/lancamentos">{t('dashboard.seeAll')}</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {(recent?.itens ?? []).map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-2 text-sm">
                    <ColorDot color={item.categoriaCor} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{item.descricao ?? item.categoriaNome}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.data)} · {item.categoriaNome}
                      </p>
                    </div>
                    <span className="font-medium tabular-nums">
                      {formatCurrency(item.tipo === 'saida' ? -item.valor : item.valor)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      <TransactionFormDialog open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}

function StatTile({
  label,
  value,
  hint,
  icon,
  loading,
}: {
  label: string
  value?: number
  hint?: string
  icon: React.ReactNode
  loading?: boolean
}) {
  return (
    <Card className="mesh-card gap-2 py-4">
      <CardContent className="space-y-1 px-4">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          {icon}
          {label}
        </p>
        {loading ? (
          <Skeleton className="h-8 w-32" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{formatCurrency(value ?? 0)}</p>
        )}
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}
