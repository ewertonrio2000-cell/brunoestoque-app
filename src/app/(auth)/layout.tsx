import { QuestionBlock } from "@/components/visual/retro-sprites"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-8 flex flex-col items-center gap-3">
        <QuestionBlock className="size-14 animate-float" />
        <h1 className="retro-logo-text text-center text-base leading-tight sm:text-lg">
          BR-INFO ESTOQUE
        </h1>
        <p className="text-muted-foreground text-xs">
          ▸ press start to play ◂
        </p>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
