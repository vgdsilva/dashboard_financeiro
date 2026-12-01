import { ChartLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-screen items-center justify-center mesh-light px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ChartLine className="size-6" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">{t('app.name')}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Card className="mesh-card">
          <CardContent>{children}</CardContent>
        </Card>
      </div>
    </div>
  )
}
