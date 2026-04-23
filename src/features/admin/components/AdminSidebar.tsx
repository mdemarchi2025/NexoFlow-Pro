/**
 * CAMINHO: src/features/admin/components/AdminSidebar.tsx
 * FINALIDADE: Menu lateral retrátil posicionado à ESQUERDA.
 */

'use client';

import { useState } from "react";
import Link from "next/link";
import { 
  Users, 
  Megaphone, 
  LayoutDashboard, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  MonitorPlay,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/admin" },
  { name: "Usuários", icon: Users, href: "/admin/users" },
  { name: "Avisos", icon: Megaphone, href: "/admin/announcements" },
  { name: "Campanhas", icon: MonitorPlay, href: "/admin/campaigns" },
  { name: "Motor de Regras", icon: Settings, href: "/admin/rules" },
];

export function AdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside 
      className={cn(
        "flex flex-col border-r bg-white transition-all duration-300 ease-in-out h-screen sticky top-0 left-0 z-50",
        isCollapsed ? "w-[70px]" : "w-64"
      )}
    >
      {/* Logo / Toggle */}
      <div className="p-4 flex items-center justify-between border-b h-14">
        {!isCollapsed && <span className="font-bold text-blue-600 truncate">NexoPro Admin</span>}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn("hover:bg-slate-100", isCollapsed && "mx-auto")}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      {/* Navegação */}
      <nav className="flex-1 p-3 space-y-2">
        {menuItems.map((item) => (
          <Link 
            key={item.href} 
            href={item.href}
            className="flex items-center p-2.5 rounded-lg hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-all group"
            title={isCollapsed ? item.name : ""}
          >
            <item.icon size={20} className={cn("min-w-[20px]", !isCollapsed && "mr-3")} />
            {!isCollapsed && (
              <span className="text-sm font-medium whitespace-nowrap overflow-hidden">
                {item.name}
              </span>
            )}
          </Link>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t">
        <button className="flex items-center w-full p-2 text-slate-500 hover:text-red-600 transition-colors">
          <LogOut size={20} />
          {!isCollapsed && <span className="ml-3 text-sm font-medium">Sair</span>}
        </button>
      </div>
    </aside>
  );
}