import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react"

// Base das mensagens de feedback: sem borda, ícone maior e texto na cor da variante
const feedback =
  "border-transparent rounded-md p-2 has-[>svg]:grid-cols-[calc(var(--spacing)*5)_1fr] has-[>svg]:gap-x-3.5 gap-y-0.5 [&>svg]:size-5 *:data-[slot=alert-title]:font-bold *:data-[slot=alert-description]:gap-2 *:data-[slot=alert-description]:text-current [&_p]:leading-snug!"

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 [&>svg]:text-current",
        // Customizações do projeto: mensagens de feedback
        info: `${feedback} bg-[#dfe9fd] text-[#1d4ed8]`,
        success: `${feedback} bg-[#f1f5ec] text-[#5a9e16]`,
        warning: `${feedback} bg-[#fff8e6] text-[#fdb913]`,
        error: `${feedback} bg-[#fef0f0] text-[#ef4444]`,
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

// Variantes do projeto já trazem o próprio ícone
const variantIcons = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
}

function Alert({
  className,
  variant,
  children,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  const Icon =
    variant && variant in variantIcons
      ? variantIcons[variant as keyof typeof variantIcons]
      : null

  return (
    <div
      data-slot="alert"
      role={variant === "info" || variant === "success" ? "status" : "alert"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" />}
      {children}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 min-h-4 font-medium tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }
