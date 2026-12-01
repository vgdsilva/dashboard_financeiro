import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function ErrorMessage({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

export function SuccessMessage({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <Alert role="status">
      <CheckCircle2 />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
