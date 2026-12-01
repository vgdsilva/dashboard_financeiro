import { useTranslation } from 'react-i18next'
import type { RecurrenceScope } from '@/api/types'

const scopes: RecurrenceScope[] = ['unico', 'futuros', 'todos']

export function ScopeOptions({
  value,
  onChange,
  name,
}: {
  value: RecurrenceScope
  onChange: (scope: RecurrenceScope) => void
  name: string
}) {
  const { t } = useTranslation()
  return (
    <fieldset className="space-y-2 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium">{t('transactions.scopeQuestion')}</legend>
      {scopes.map((scope) => (
        <label key={scope} className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name={name}
            className="size-4 accent-[var(--primary)]"
            checked={value === scope}
            onChange={() => onChange(scope)}
          />
          {t(`transactions.scope_${scope}`)}
        </label>
      ))}
    </fieldset>
  )
}
