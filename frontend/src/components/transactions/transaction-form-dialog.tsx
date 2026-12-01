import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { RecurrenceScope, Transaction } from '@/api/types'
import { ColorDot } from '@/components/category-badge'
import { ErrorMessage } from '@/components/feedback'
import { ScopeOptions } from '@/components/transactions/scope-options'
import { Button } from '@/components/ui/button'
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCategories, useSaveTransaction } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { parseMoney, todayIso } from '@/lib/format'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: Transaction
  onSaved?: (count: number) => void
}

export function TransactionFormDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open && <TransactionForm key={props.transaction?.id ?? 'novo'} {...props} />}
    </Dialog>
  )
}

function TransactionForm({ transaction, onOpenChange, onSaved }: Props) {
  const { t } = useTranslation()
  const { data: categories = [] } = useCategories()
  const save = useSaveTransaction()
  const [date, setDate] = useState(transaction?.data ?? todayIso())
  const [amount, setAmount] = useState(transaction ? transaction.valor.toFixed(2).replace('.', ',') : '')
  const [categoryId, setCategoryId] = useState(transaction?.categoriaId ?? '')
  const [description, setDescription] = useState(transaction?.descricao ?? '')
  const [repeat, setRepeat] = useState('1')
  const [scope, setScope] = useState<RecurrenceScope>('unico')
  const [error, setError] = useState<string | null>(null)

  // Ativas, mais a categoria atual do lançamento mesmo que tenha sido desativada.
  const options = useMemo(
    () => categories.filter((c) => c.ativa || c.id === transaction?.categoriaId),
    [categories, transaction?.categoriaId],
  )
  const isRecurring = !!transaction?.recorrenciaId

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = parseMoney(amount)
    if (!(value > 0)) return setError(t('transactions.invalidAmount'))
    if (!categoryId) return setError(t('transactions.chooseCategory'))
    try {
      const result = await save.mutateAsync({
        id: transaction?.id,
        scope: isRecurring ? scope : undefined,
        input: {
          data: date,
          valor: value,
          categoriaId: categoryId,
          descricao: description.trim() || null,
          ...(transaction ? {} : { repetirMeses: Number(repeat) || 1 }),
        },
      })
      onSaved?.(Array.isArray(result) ? result.length : result.atualizados)
      onOpenChange(false)
    } catch (err) {
      setError(getApiErrorMessage(err, t('common.genericError')))
    }
  }

  return (
    <DialogContent className="sm:max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <DialogHeader>
          <DialogTitle>{transaction ? t('transactions.editTitle') : t('transactions.new')}</DialogTitle>
          <DialogDescription>{t('transactions.subtitle')}</DialogDescription>
        </DialogHeader>
        <ErrorMessage message={error} />
        {options.length === 0 && <ErrorMessage message={t('transactions.noCategories')} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lancamento-data">{t('transactions.date')}</Label>
            <Input id="lancamento-data" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lancamento-valor">{t('transactions.amount')}</Label>
            <Input
              id="lancamento-valor"
              inputMode="decimal"
              placeholder="0,00"
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="lancamento-categoria">{t('transactions.category')}</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger id="lancamento-categoria" className="w-full">
              <SelectValue placeholder={t('transactions.categoryPlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              {(['entrada', 'saida'] as const).map((type) => {
                const items = options.filter((c) => c.tipo === type)
                if (items.length === 0) return null
                return (
                  <SelectGroup key={type}>
                    <SelectLabel>{t(type === 'entrada' ? 'common.incomes' : 'common.expenses')}</SelectLabel>
                    {items.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        <ColorDot color={c.cor} />
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )
              })}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="lancamento-descricao">{t('transactions.description')}</Label>
          <Input
            id="lancamento-descricao"
            maxLength={200}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        {!transaction && (
          <div className="space-y-2">
            <Label htmlFor="lancamento-repetir">{t('transactions.repeat')}</Label>
            <Input
              id="lancamento-repetir"
              type="number"
              min={1}
              max={120}
              className="w-28"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              aria-describedby="lancamento-repetir-hint"
            />
            <p id="lancamento-repetir-hint" className="text-xs text-muted-foreground">
              {t('transactions.repeatHint')}
            </p>
          </div>
        )}
        {isRecurring && <ScopeOptions name="escopo-edicao" value={scope} onChange={setScope} />}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={save.isPending || options.length === 0}>
            {save.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
