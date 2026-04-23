'use client';

import { useEffect } from 'react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import PendingApprovalPage from '@/components/PendingApproval';

const profileCompletionRoutes: Record<string, string> = {
  advertiser: '/advertiser/profile',
  driver: '/driver/profile',
  passenger: '/passenger/profile',
  candidato: '/careers',
  investor: '/investors',
  admin: '/admin/dashboard',
  collaborator: '/admin/dashboard',
};

function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export default function AuthCheckPage() {
  const { user, profile, isUserLoading, userError } = useUser();
  const router = useRouter();

  useEffect(() => {
    console.log('[AuthCheck] estado atual:', {
      hasUser: !!user,
      uid: user?.uid,
      email: user?.email,
      profile,
      isUserLoading,
      userError,
    });

    // 1) Ainda carregando auth/perfil
    if (isUserLoading) return;

    // 2) Sem usuário: volta pro login
    if (!user) {
      router.replace('/login');
      return;
    }

    // 3) Deu erro ao ler o perfil (ex: regras do Firestore)
    if (userError) {
      console.error('[AuthCheck] erro ao carregar perfil:', userError);
      router.replace('/perfil');
      return;
    }

    // 4) Não existe perfil (doc não encontrado)
    if (!profile) {
      router.replace('/perfil');
      return;
    }

    // 5) Perfil existe: roteamento por status
    switch (profile.profileStatus) {
      case 'active': {
        const targetRoute =
          profile.userType === 'admin' || profile.userType === 'collaborator'
            ? '/admin/dashboard'
            : `/${profile.userType}/dashboard`;
        router.replace(targetRoute);
        return;
      }

      case 'pending_completion': {
        const completionRoute = profileCompletionRoutes[profile.userType];
        router.replace(completionRoute ?? '/perfil');
        return;
      }

      default:
        // pending_approval / rejected / etc.
        return;
    }
  }, [user, profile, isUserLoading, userError, router]);

  if (isUserLoading) {
    return <LoadingScreen message="Verificando sessão e perfil..." />;
  }

  if (profile && profile.profileStatus !== 'active' && profile.profileStatus !== 'pending_completion') {
    return <PendingApprovalPage />;
  }

  return <LoadingScreen message="Direcionando para o seu painel..." />;
}