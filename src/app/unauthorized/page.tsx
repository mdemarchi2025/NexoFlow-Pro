/**
 * CAMINHO: src/app/unauthorized/page.tsx
 * FINALIDADE: Informar ao usuário que ele não possui permissão para acessar a rota solicitada.
 * Esta página é o destino dos redirecionamentos disparados pelo RoleGuard.
 */

'use client';

import { ShieldAlert, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    // BLOC: Container Principal de Erro
    // Utiliza classes do Tailwind para garantir centralização total e visual limpo.
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
      
      {/* BLOC: Iconografia de Alerta */}
      <div className="mb-6 rounded-full bg-destructive/10 p-6">
        <ShieldAlert className="h-16 w-16 text-destructive" />
      </div>

      {/* BLOC: Mensagem de Texto */}
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-foreground">
        Acesso Restrito
      </h1>
      <p className="mb-8 max-w-md text-muted-foreground">
        Desculpe, sua conta não possui as permissões necessárias para visualizar esta página. 
        Se você acredita que isso é um erro, entre em contato com o suporte.
      </p>

      {/* BLOC: Ações de Recuperação */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button 
          variant="outline" 
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
        
        <Button 
          onClick={() => router.push('/')}
          className="flex items-center gap-2"
        >
          <Home className="h-4 w-4" />
          Ir para o Início
        </Button>
      </div>

      {/* BLOC: Rodapé Técnico */}
      <p className="mt-12 text-xs text-muted-foreground/50 uppercase tracking-widest">
        NexoFlow Security Protocol
      </p>
    </div>
  );
}