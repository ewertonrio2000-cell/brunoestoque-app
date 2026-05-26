"use client"

import { LogOut } from "lucide-react"

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { USER_ROLE_LABELS } from "@/lib/format"
import type { UserRole } from "@/lib/database.types"
import { logoutAction } from "@/app/actions/auth"

interface Props {
  fullName: string | null
  email: string
  role: UserRole
}

function initials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?"
  )
}

export function UserMenu({ fullName, email, role }: Props) {
  const displayName = fullName ?? email

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Menu do usuário"
            className="hover:bg-muted focus-visible:ring-ring/50 inline-flex items-center justify-center rounded-full p-0.5 outline-none transition-colors focus-visible:ring-2"
          >
            <Avatar className="size-8">
              <AvatarFallback className="text-xs font-semibold">
                {initials(displayName)}
              </AvatarFallback>
            </Avatar>
          </button>
        }
      />
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="font-medium">{displayName}</div>
          <div className="text-muted-foreground text-xs font-normal">
            {email}
          </div>
          <div className="text-muted-foreground text-xs font-normal">
            {USER_ROLE_LABELS[role]}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <DropdownMenuItem
            render={
              <button
                type="submit"
                className="text-destructive focus:text-destructive w-full cursor-pointer"
              >
                <LogOut className="size-4" />
                Sair
              </button>
            }
          />
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
