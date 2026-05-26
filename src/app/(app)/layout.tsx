import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppHeader } from "@/components/layout/app-header"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { requireUser } from "@/lib/auth"

export const dynamic = "force-dynamic"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser()

  return (
    <SidebarProvider>
      <AppSidebar role={user.profile.role} />
      <SidebarInset className="!bg-transparent">
        <AppHeader
          fullName={user.profile.full_name}
          email={user.email}
          role={user.profile.role}
        />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
