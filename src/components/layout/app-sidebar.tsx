"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Box,
  Building2,
  LayoutDashboard,
  LogOut,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react"

import { logoutAction } from "@/app/actions/auth"
import { QuestionBlock } from "@/components/visual/retro-sprites"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { UserRole } from "@/lib/database.types"

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles?: UserRole[]
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Operação",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/vendas/nova", label: "Nova venda", icon: ShoppingCart },
      { href: "/vendas", label: "Histórico de vendas", icon: Receipt },
    ],
  },
  {
    label: "Catálogo",
    items: [
      { href: "/produtos", label: "Produtos", icon: Package },
      { href: "/parceiros", label: "Parceiros", icon: Building2 },
    ],
  },
  {
    label: "Estoque",
    items: [
      { href: "/estoque/proprio", label: "Estoque próprio", icon: Box },
      { href: "/estoque/parceiros", label: "Estoque de parceiros", icon: Building2 },
    ],
  },
  {
    label: "Financeiro",
    items: [
      { href: "/financeiro/repasses", label: "Repasses", icon: Wallet },
      { href: "/financeiro/relatorios", label: "Relatórios", icon: BarChart3 },
    ],
  },
  {
    label: "Sistema",
    items: [
      {
        href: "/configuracoes/whatsapp",
        label: "WhatsApp",
        icon: Settings,
        roles: ["owner"],
      },
      {
        href: "/configuracoes/equipe",
        label: "Equipe",
        icon: Users,
        roles: ["owner"],
      },
    ],
  },
]

export function AppSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/dashboard"
          className="group flex items-center gap-2 px-2 py-2 text-base font-semibold"
        >
          <QuestionBlock className="size-7 transition-transform group-hover:animate-pixel-spin" />
          <span className="retro-logo-text text-[10px] leading-tight">
            BR-INFO
            <br />
            ESTOQUE
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.roles || item.roles.includes(role),
          )
          if (visibleItems.length === 0) return null

          return (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {visibleItems.map((item) => {
                    const active =
                      pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        pathname.startsWith(item.href))
                    const Icon = item.icon
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          isActive={active}
                          render={
                            <Link href={item.href}>
                              <Icon className="size-4" />
                              <span>{item.label}</span>
                            </Link>
                          }
                        />
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
      <SidebarFooter>
        <form action={logoutAction}>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={
                  <button
                    type="submit"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive w-full cursor-pointer"
                  >
                    <LogOut className="size-4" />
                    <span>Sair</span>
                  </button>
                }
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </form>
      </SidebarFooter>
    </Sidebar>
  )
}
