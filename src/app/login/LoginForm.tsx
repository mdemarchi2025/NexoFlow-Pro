
'use client';

import { useAuth } from '@/firebase';
import LoginFormContent from './LoginFormContent';
import { Loader2 } from 'lucide-react';

/**
 * Este é um componente "Wrapper" que atua como uma barreira de cliente.
 * Sua única responsabilidade é garantir que o Firebase Auth (`auth`) esteja
 * disponível antes de tentar renderizar o formulário de login real (`LoginFormContent`).
 * Isso resolve o erro de renderização do servidor (SSR) de forma definitiva.
 */
export default function LoginForm() {
  const { auth } = useAuth();

  // Garante que o formulário só seja renderizado quando o 'auth' estiver disponível
  if (!auth) {
    return (
        <div className="h-48 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin"/>
                <p className="text-sm text-muted-foreground">Preparando autenticação...</p>
            </div>
        </div>
    );
  }

  return (
      <LoginFormContent />
  );
}
