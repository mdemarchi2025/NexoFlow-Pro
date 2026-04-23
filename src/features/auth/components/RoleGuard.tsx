'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from "@/firebase";
import { Loader2 } from "lucide-react";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { profile, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading) {
      if (!profile) {
        router.push('/login');
      } else if (!allowedRoles.includes(profile.userType)) {
        console.warn(`Acesso negado: Usuário ${profile.userType} tentou acessar rota restrita.`);
        router.push('/unauthorized'); 
      }
    }
  }, [profile, isUserLoading, router, allowedRoles]);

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

  return <>{children}</>;
}
