/**
 * CAMINHO: src/app/admin/users/page.tsx
 * ATUALIZAÇÃO: Conexão com dados reais do Firestore.
 */

'use client';

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Search, Loader2, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { UserApprovalDetails } from "@/features/admin/components/UserApprovalDetails";
import { AdminUserService } from "@/features/admin/services/admin-user.service";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const { toast } = useToast();

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await AdminUserService.getPendingUsers();
      setUsers(data);
    } catch (error) {
      toast({ title: "Erro ao carregar usuários", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleApprove = async (id: string) => {
    try {
      await AdminUserService.approveUser(id);
      toast({ title: "Usuário aprovado com sucesso!" });
      loadUsers(); // Recarrega a lista
    } catch (error) {
      toast({ title: "Erro ao aprovar", variant: "destructive" });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestão de Usuários</h1>
        <Button variant="outline" size="sm" onClick={loadUsers}>
          <RefreshCw className={loading ? "animate-spin" : ""} size={16} />
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center p-20"><Loader2 className="animate-spin text-blue-600" /></div>
      ) : users.length === 0 ? (
        <p className="text-center text-slate-400 p-20">Nenhum usuário pendente de aprovação.</p>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <Sheet key={user.id}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex gap-4 items-center">
                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold uppercase">
                      {user.displayName?.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold">{user.displayName}</span>
                      <Badge variant="secondary" className="w-fit text-[10px] uppercase">{user.userType}</Badge>
                    </div>
                  </div>
                  
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedUser(user)}>
                      <Eye className="mr-2 h-4 w-4" /> Detalhes
                    </Button>
                  </SheetTrigger>
                </CardContent>
              </Card>

              <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Análise de Perfil</SheetTitle>
                </SheetHeader>
                <UserApprovalDetails 
                  user={selectedUser} 
                  onApprove={handleApprove}
                  onReject={(id) => AdminUserService.rejectUser(id).then(loadUsers)}
                />
              </SheetContent>
            </Sheet>
          ))}
        </div>
      )}
    </div>
  );
}