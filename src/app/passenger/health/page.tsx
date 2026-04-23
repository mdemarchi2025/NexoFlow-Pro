
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// A página de saúde é mais relevante para o motorista, redirecionando o passageiro.
export default function DeprecatedHealthPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/passenger/dashboard');
  }, [router]);

  return null;
}
