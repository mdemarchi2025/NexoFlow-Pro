
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// A página de preços foi movida para /for-advertisers para melhor clareza.
// Este componente redireciona a URL antiga para a nova.
export default function DeprecatedPricingPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/for-advertisers');
  }, [router]);

  return null;
}
