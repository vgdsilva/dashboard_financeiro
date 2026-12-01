import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Category, CategoryType } from '@/api/types'
import { ErrorMessage } from '@/components/feedback'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useSaveCategory } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: Category
  defaultType?: CategoryType
  onSaved: () => void
}

export function CategoryFormDialog(props: Props) {
  // A key recria o formulário a cada abertura, com os valores da categoria escolhida.
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open && <CategoryForm key={props.category?.id ?? 'nova'} {...props} />}
    </Dialog>
  )
}

function CategoryForm({ category, defaultType, onOpenChange, onSaved }: Props) {
  const { t } = useTranslation()
  const save = useSaveCategory()
  const [name, setName] = useState(category?.nome ?? '')
  const [type, setType] = useState<CategoryType>(category?.tipo ?? defaultType ?? 'saida')
  const [color, setColor] = useState(category?.cor ?? '#6B7280')
  const [active, setActive] = useState(category?.ativa ?? true)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError(t('categories.nameRequired'))
      return
    }
    try {
      await save.mutateAsync({ id: category?.id, input: { nome: name.trim(), tipo: type, cor: color, ativa: active } })
      onSaved()
      onOpenChange(false)
    } catch (err) {
      setError(getApiErrorMessage(err, t('common.genericError')))
    }
  }

  return (
    <DialogContent>
      <form onSubmit={handleSubmit} className="space-y-4">
        <DialogHeader>
          <DialogTitle>{category ? t('categories.editTitle') : t('categories.new')}</DialogTitle>
          <DialogDescription>{t('categories.activeHint')}</DialogDescription>
        </DialogHeader>
        <ErrorMessage message={error} />
        <div className="space-y-2">
          <Label htmlFor="categoria-nome">{t('categories.name')}</Label>
          <Input id="categoria-nome" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoFocus />
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-4">
          <div className="space-y-2">
            <Label htmlFor="categoria-tipo">{t('categories.type')}</Label>
            <Select value={type} onValueChange={(v) => setType(v as CategoryType)}>
              <SelectTrigger id="categoria-tipo" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">{t('common.income')}</SelectItem>
                <SelectItem value="saida">{t('common.expense')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="categoria-cor">{t('categories.color')}</Label>
            <Input
              id="categoria-cor"
              type="color"
              className="h-9 w-16 cursor-pointer p-1"
              value={color}
              onChange={(e) => setColor(e.target.value.toUpperCase())}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-[var(--primary)]"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          {t('categories.active')}
        </label>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
