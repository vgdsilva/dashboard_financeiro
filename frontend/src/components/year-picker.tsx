import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

export function YearPicker({ year, onChange }: { year: number; onChange: (year: number) => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
      <Button variant="ghost" size="icon" onClick={() => onChange(year - 1)} aria-label={t('common.previousYear')}>
        <ChevronLeft />
      </Button>
      <span className="min-w-14 text-center text-sm font-semibold tabular-nums">{year}</span>
      <Button variant="ghost" size="icon" onClick={() => onChange(year + 1)} aria-label={t('common.nextYear')}>
        <ChevronRight />
      </Button>
    </div>
  )
}
