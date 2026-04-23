
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// A página de empregos é mais relevante para o motorista, redirecionando o passageiro.
export default function DeprecatedJobsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/passenger/dashboard');
  }, [router]);

  return null;
}
