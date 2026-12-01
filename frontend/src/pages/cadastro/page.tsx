import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { AuthResponse } from '@/api/types'
import { AuthLayout } from '@/components/auth/auth-layout'
import { ErrorMessage } from '@/components/feedback'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import api, { getApiErrorMessage } from '@/lib/api'
import { setToken } from '@/lib/auth'

export default function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nome: '', email: '', senha: '' })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      const { data } = await api.post<AuthResponse>('/api/auth/cadastro', form)
      setToken(data.token)
      navigate('/', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, t('auth.registerError')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage message={error} />
        <div className="space-y-2">
          <Label htmlFor="nome">{t('auth.name')}</Label>
          <Input id="nome" autoComplete="name" required maxLength={120} value={form.nome} onChange={update('nome')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t('auth.email')}</Label>
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={update('email')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="senha">{t('auth.password')}</Label>
          <Input
            id="senha"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={form.senha}
            onChange={update('senha')}
            aria-describedby="senha-hint"
          />
          <p id="senha-hint" className="text-xs text-muted-foreground">
            {t('auth.passwordHint')}
          </p>
        </div>
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? t('auth.registering') : t('auth.registerButton')}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t('auth.haveAccount')}{' '}
          <Link to="/entrar" className="font-medium text-primary hover:underline">
            {t('auth.loginTitle')}
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
