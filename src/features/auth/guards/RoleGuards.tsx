/**
 * CAMINHO: src/features/auth/components/RoleGuard.tsx
 * FINALIDADE: Proteção de rotas baseada no perfil (userType) do usuário.
 * Este componente deve envolver o conteúdo de layouts específicos (ex: app/admin/layout.tsx)
 * para garantir que apenas perfis autorizados visualizem o conteúdo e para forçar
 * o redirecionamento de usuários não autorizados.
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from "@/firebase"; // Hook que centraliza Auth + Firestore [cite: 88, 89]
import { Loader2 } from "lucide-react";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: string[]; // Lista de perfis permitidos (ex: ['admin', 'staff']) [cite: 219]
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { profile, isUserLoading } = useUser();
  const router = useRouter();

  // BLOCO: Lógica de Monitoramento de Autorização
  // Verifica se o carregamento terminou e se o perfil do usuário possui a permissão necessária.
  useEffect(() => {
    if (!isUserLoading) {
      if (!profile) {
        // Se não há perfil, redireciona para o login (identidade não confirmada)
        router.push('/login');
      } else if (!allowedRoles.includes(profile.userType)) {
        // Se o papel (userType) não está na lista permitida, bloqueia o acesso [cite: 211, 212]
        console.warn(`Acesso negado: Usuário ${profile.userType} tentou acessar rota restrita.`);
        router.push('/unauthorized'); 
      }
    }
  }, [profile, isUserLoading, router, allowedRoles]);

  // BLOCO: Estado de Carregamento (Feedback Visual)
  // Enquanto o Firebase/Firestore responde, exibimos um loader para evitar "flicker" de UI.
  if (isUserLoading || !profile || !allowedRoles.includes(profile.userType)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className='text-muted-foreground italic text-sm'>Validando credenciais...</p>
        </div>
      </div>
    );
  }

  // BLOCO: Renderização Autorizada
  // Se passou por todas as verificações, libera o conteúdo da página/layout.
  return <>{children}</>;
}