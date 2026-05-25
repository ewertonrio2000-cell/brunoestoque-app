import { Package } from "lucide-react"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted/30 flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-8 flex items-center gap-2 text-2xl font-semibold">
        <Package className="size-7" />
        <span>Estoque App</span>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
