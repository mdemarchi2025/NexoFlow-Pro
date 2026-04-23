
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Página desativada para o MVP. Redireciona para a home.
export default function DeprecatedSocialProjectsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null;
}
