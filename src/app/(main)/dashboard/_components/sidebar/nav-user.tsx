"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { CircleUser, Compass, CreditCard, EllipsisVertical, LogOut, School } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { logoutStudent } from "@/lib/apprenant.api";
import { getInitials } from "@/lib/utils";
import { useAcademicStore } from "@/stores/academic/academic-store";
import { useApprenantSessionStore } from "@/stores/auth/apprenant-session-store";

export function NavUser({
  user,
}: {
  readonly user: {
    readonly name: string;
    readonly email: string;
    readonly avatar: string;
  };
}) {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const getActiveEtablissement = useAcademicStore((s) => s.getActiveEtablissement);
  const activeEtab = getActiveEtablissement();

  const sessionProfile = useApprenantSessionStore((s) => s.profile);
  const clearSession = useApprenantSessionStore((s) => s.clearSession);
  const requestReopenOnboarding = useApprenantSessionStore((s) => s.requestReopenOnboarding);

  const displayUser = {
    name: sessionProfile?.name || user.name,
    email: sessionProfile?.email || user.email,
    avatar: sessionProfile?.avatar || user.avatar,
  };

  const handleLogout = async () => {
    try {
      await logoutStudent();
    } catch {
      // Clear local session regardless of network errors
    } finally {
      clearSession();
      toast.success("Déconnexion réussie");
      router.replace("/auth/v2/login");
    }
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="border border-border/30 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={displayUser.avatar || undefined} alt={displayUser.name} />
                <AvatarFallback className="rounded-lg bg-primary/10 font-semibold text-primary">
                  {getInitials(displayUser.name)}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{displayUser.name}</span>
                <span className="truncate text-muted-foreground text-xs">{displayUser.email}</span>
              </div>
              <EllipsisVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={displayUser.avatar || undefined} alt={displayUser.name} />
                  <AvatarFallback className="rounded-lg">{getInitials(displayUser.name)}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{displayUser.name}</span>
                  <span className="truncate text-muted-foreground text-xs">{displayUser.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profil" className="flex cursor-pointer items-center gap-2">
                  <CircleUser className="size-4" />
                  <span>Mon Profil Apprenant</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/etablissement" className="flex cursor-pointer items-center gap-2">
                  <School className="size-4" />
                  <span>Profil Établissement ({activeEtab.shortName})</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/facturation" className="flex cursor-pointer items-center gap-2">
                  <CreditCard className="size-4" />
                  <span>Mes Règlements & Facturation</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={requestReopenOnboarding} className="flex cursor-pointer items-center gap-2">
                <Compass className="size-4" />
                <span>Guide de démarrage</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="mr-2 size-4" />
              <span>Se déconnecter</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
