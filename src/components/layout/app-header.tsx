import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"
import type { UserRole } from "@/lib/database.types"

interface Props {
  fullName: string | null
  email: string
  role: UserRole
}

export function AppHeader({ fullName, email, role }: Props) {
  return (
    <header className="bg-background/80 sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
      </div>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <UserMenu fullName={fullName} email={email} role={role} />
      </div>
    </header>
  )
}
