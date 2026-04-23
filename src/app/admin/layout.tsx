/**
 * CAMINHO: src/app/admin/layout.tsx
 * FINALIDADE: Layout estrutural do Admin com Sidebar à esquerda.
 */

import { AdminSidebar } from "@/features/admin/components/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar na Esquerda */}
      <AdminSidebar />
      
      {/* Conteúdo Principal na Direita */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b bg-white flex items-center px-6">
          <span className="text-sm font-medium text-slate-500">NexoPro / Admin Panel</span>
        </header>
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}