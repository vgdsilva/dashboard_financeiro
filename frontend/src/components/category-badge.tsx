import { useTranslation } from 'react-i18next'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { CategoryType } from '@/api/types'
import { cn } from '@/lib/utils'

export function ColorDot({ color, className }: { color: string | null; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-2.5 shrink-0 rounded-full bg-muted-foreground/40', className)}
      style={color ? { backgroundColor: color } : undefined}
    />
  )
}

/** Tipo da categoria com ícone + texto, para não depender só da cor. */
export function TypeLabel({ type }: { type: CategoryType }) {
  const { t } = useTranslation()
  const income = type === 'entrada'
  const Icon = income ? ArrowUpRight : ArrowDownRight
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
      <Icon className={cn('size-3.5', income ? 'text-income' : 'text-expense')} />
      {t(income ? 'common.income' : 'common.expense')}
    </span>
  )
}
