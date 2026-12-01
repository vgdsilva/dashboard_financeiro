import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { Category, CategoryType } from '@/api/types'
import { ColorDot } from '@/components/category-badge'
import { ErrorMessage, SuccessMessage } from '@/components/feedback'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories, useRemoveCategory } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { CategoryFormDialog } from './category-form-dialog'

export default function CategoriesPage() {
  const { t } = useTranslation()
  const { data: categories = [], isLoading, error: loadError } = useCategories()
  const remove = useRemoveCategory()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | undefined>()
  const [defaultType, setDefaultType] = useState<CategoryType>('saida')
  const [deleting, setDeleting] = useState<Category | undefined>()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const openNew = (type: CategoryType) => {
    setEditing(undefined)
    setDefaultType(type)
    setFormOpen(true)
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await remove.mutateAsync(deleting.id)
      setSuccess(t('categories.deleted'))
      setError(null)
    } catch (err) {
      setError(getApiErrorMessage(err, t('common.genericError')))
      setSuccess(null)
    } finally {
      setDeleting(undefined)
    }
  }

  const groups: { type: CategoryType; title: string }[] = [
    { type: 'entrada', title: t('common.incomes') },
    { type: 'saida', title: t('common.expenses') },
  ]

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={t('categories.title')}
        subtitle={t('categories.subtitle')}
        actions={
          <Button onClick={() => openNew('saida')}>
            <Plus /> {t('categories.new')}
          </Button>
        }
      />
      <div className="mb-4 space-y-2">
        <ErrorMessage message={error ?? (loadError ? getApiErrorMessage(loadError, t('common.genericError')) : null)} />
        <SuccessMessage message={success} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {groups.map((group) => {
          const items = categories.filter((c) => c.tipo === group.type)
          return (
            <Card key={group.type} className="mesh-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{group.title}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => openNew(group.type)}>
                  <Plus /> {t('common.new')}
                </Button>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-9 w-full" />
                    ))}
                  </div>
                ) : items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('categories.empty')}</p>
                ) : (
                  <ul className="divide-y">
                    {items.map((category) => (
                      <li key={category.id} className="flex items-center gap-3 py-2">
                        <ColorDot color={category.cor} />
                        <span
                          className={
                            category.ativa ? 'flex-1 text-sm' : 'flex-1 text-sm text-muted-foreground line-through'
                          }
                        >
                          {category.nome}
                        </span>
                        {!category.ativa && <Badge variant="outline">{t('categories.inactive')}</Badge>}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`${t('common.edit')} ${category.nome}`}
                          onClick={() => {
                            setEditing(category)
                            setFormOpen(true)
                          }}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`${t('common.delete')} ${category.nome}`}
                          onClick={() => setDeleting(category)}
                        >
                          <Trash2 />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
        defaultType={defaultType}
        onSaved={() => {
          setSuccess(t('categories.saved'))
          setError(null)
        }}
      />

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('categories.deleteTitle')}</DialogTitle>
            <DialogDescription>{t('categories.deleteHint')}</DialogDescription>
          </DialogHeader>
          <p className="text-sm">{t('categories.deleteConfirm', { name: deleting?.nome })}</p>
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
