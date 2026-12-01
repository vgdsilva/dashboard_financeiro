import { formatCurrency } from '@/lib/format'

type Item = { name?: string | number; value?: number | string; color?: string; dataKey?: string | number }

/** Tooltip dos gráficos: texto nas cores de texto, a cor da série só no marcador. */
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
}: {
  active?: boolean
  payload?: Item[]
  label?: string | number
  labelFormatter?: (label: string) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      {label !== undefined && (
        <p className="mb-1 font-medium">{labelFormatter ? labelFormatter(String(label)) : label}</p>
      )}
      <ul className="space-y-0.5">
        {payload.map((item) => (
          <li key={String(item.dataKey ?? item.name)} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
            <span className="text-muted-foreground">{item.name}</span>
            <span className="ml-auto pl-4 font-medium tabular-nums">{formatCurrency(Number(item.value ?? 0))}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
