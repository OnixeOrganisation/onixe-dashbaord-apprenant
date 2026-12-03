"use client";

import Image from "next/image";
import Link from "next/link";

import { useShallow } from "zustand/react/shallow";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { APP_CONFIG } from "@/config/app-config";
import { rootUser } from "@/data/users";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { SchoolSwitcher } from "./school-switcher";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { sidebarVariant, sidebarCollapsible, isSynced } = usePreferencesStore(
    useShallow((s) => ({
      sidebarVariant: s.values.sidebar_variant,
      sidebarCollapsible: s.values.sidebar_collapsible,
      isSynced: s.isSynced,
    })),
  );

  const { open, setOpen } = useSidebar();

  const variant = isSynced ? sidebarVariant : props.variant;
  const collapsible = isSynced ? sidebarCollapsible : props.collapsible;

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!open) {
      setOpen(true);
    }
    props.onMouseEnter?.(e);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!open) {
      setOpen(true);
    }
    props.onClickCapture?.(e);
  };

  return (
    <Sidebar
      {...props}
      variant={variant}
      collapsible={collapsible}
      onMouseEnter={handleMouseEnter}
      onClickCapture={handleClickCapture}
    >
      <SidebarHeader className="border-sidebar-border/50 border-b p-0">
        <SidebarMenu className="px-2 pt-2">
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link prefetch={false} href="/dashboard/accueil" className="flex items-center gap-3 px-1">
                <Image
                  src="/images/logo-court.png"
                  alt="Onixe Logo"
                  width={32}
                  height={32}
                  className="size-8 shrink-0 object-contain"
                  priority
                />
                <span className="font-bold text-foreground text-lg tracking-tight">{APP_CONFIG.name}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SchoolSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={sidebarItems} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/50">
        <NavUser user={rootUser} />
      </SidebarFooter>
    </Sidebar>
  );
}
