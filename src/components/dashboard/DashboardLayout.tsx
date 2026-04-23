/**
 * CAMINHO: src/components/dashboard/DashboardLayout.tsx
 * FINALIDADE: Layout visual unificado (Sidebar + Header + Main Content).
 */

'use client';

import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { useUser } from "@/firebase";
import { LogOut, User as UserIcon, LayoutDashboard, Users, Car, Megaphone, Ticket, type LucideIcon } from "lucide-react";
import Link from "next/link";

const NAV_ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  Car,
  Megaphone,
  Ticket,
};

type DashboardNavItem = {
  label: string;
  href: string;
  icon: string | LucideIcon;
};

interface DashboardLayoutProps {
  children: React.ReactNode;
  navItems: DashboardNavItem[];
}

function resolveIcon(icon: string | LucideIcon) {
  if (typeof icon === "string") {
    return NAV_ICON_MAP[icon] ?? UserIcon;
  }

  return icon;
}

export function DashboardLayout({ children, navItems }: DashboardLayoutProps) {
  const { profile } = useUser();

  return (
    <SidebarProvider>
      {/* BLOCO: Barra Lateral (Sidebar) */}
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-4 font-bold text-primary">NexoFlow</SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => {
              const Icon = resolveIcon(item.icon);

              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild tooltip={item.label}>
                    <Link href={item.href}>
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        {/* BLOCO: Cabeçalho (Header) */}
        <header className="flex h-16 items-center justify-between border-b px-4 gap-4">
          <SidebarTrigger />
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">{profile?.firstName && profile?.lastName ? `${profile.firstName} ${profile.lastName}` : "Usuário"}</span>
            <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
               <UserIcon className="h-4 w-4" />
            </div>
          </div>
        </header>

        {/* BLOCO: Área de Conteúdo */}
        <main className="p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}