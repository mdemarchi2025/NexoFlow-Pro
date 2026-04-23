/**
 * CAMINHO: src/features/admin/components/UserApprovalDetails.tsx
 * FINALIDADE: Exibir dados completos, documentos e histórico para decisão do Admin.
 */

'use client';

import { Check, X, ShieldAlert, FileText, MapPin, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserApprovalProps {
  user: any;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export function UserApprovalDetails({ user, onApprove, onReject }: UserApprovalProps) {
  if (!user) return null;

  return (
    <div className="space-y-6 py-4 animate-in slide-in-from-right duration-300">
      {/* Header do Perfil */}
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 border-2 border-blue-100">
          <AvatarImage src={user.photoURL} />
          <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{user.displayName}</h2>
          <Badge variant="secondary" className="capitalize">{user.userType}</Badge>
        </div>
      </div>

      <Separator />

      {/* Seção: Informações Básicas */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="space-y-1">
          <p className="text-slate-500 flex items-center gap-1"><FileText size={14} /> CPF/CNPJ</p>
          <p className="font-medium">{user.cpf || user.cnpj || "Não informado"}</p>
        </div>
        <div className="space-y-1">
          <p className="text-slate-500 flex items-center gap-1"><MapPin size={14} /> Localização</p>
          <p className="font-medium">{user.city || "N/A"} - {user.state || "N/A"}</p>
        </div>
      </div>

      {/* Seção Condicional: Dados de Empresa (Advertiser) */}
      {user.userType === 'advertiser' && (
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
            <Building2 size={14} /> Dados Corporativos
          </h3>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <p><span className="text-slate-500">Razão Social:</span> {user.companyName}</p>
            <p><span className="text-slate-500">Endereço Fiscal:</span> {user.address}</p>
          </div>
        </div>
      )}

      {/* Seção Condicional: Documentos do Motorista (Driver) */}
      {user.userType === 'driver' && (
        <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 space-y-3">
          <h3 className="text-xs font-bold text-blue-400 uppercase flex items-center gap-2">
            < ShieldAlert size={14} /> Verificação de Condutor
          </h3>
          <p className="text-sm"><span className="text-slate-500">Registro CNH:</span> {user.cnh}</p>
          <div className="aspect-video bg-slate-200 rounded border flex items-center justify-center text-slate-400 text-xs italic">
            Visualização do Documento (Upload)
          </div>
        </div>
      )}

      {/* Ações de Decisão */}
      <div className="flex gap-3 pt-6">
        <Button 
          onClick={() => onApprove(user.id)}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700"
        >
          <Check className="mr-2 h-4 w-4" /> Aprovar Cadastro
        </Button>
        <Button 
          onClick={() => onReject(user.id)}
          variant="destructive" 
          className="flex-1"
        >
          <X className="mr-2 h-4 w-4" /> Recusar
        </Button>
      </div>
    </div>
  );
}