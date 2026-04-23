// User Cliente. Componente que exibe um banner de consentimento de cookies para novos usuários.
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CookieConsentBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Acessa o localStorage apenas no lado do cliente, após a hidratação.
    const consentGiven = localStorage.getItem('cookie_consent');
    
    // Mostra o banner apenas se o usuário ainda não tiver feito uma escolha.
    if (!consentGiven) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'true');
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie_consent', 'false');
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <div className={cn(
      "fixed bottom-0 inset-x-0 z-50",
      "p-4 bg-card border-t border-border shadow-lg",
      "transition-transform duration-300 ease-in-out",
      showBanner ? "translate-y-0" : "translate-y-full"
    )}>
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-card-foreground">
          Nós utilizamos cookies para melhorar sua experiência de navegação. Ao continuar, você concorda com a nossa{' '}
          <Link href="/privacy" className="font-medium text-primary hover:underline">
            Política de Privacidade
          </Link>.
        </p>
        <div className="flex gap-2 flex-shrink-0">
          <Button onClick={handleAccept} size="sm">Aceitar</Button>
          <Button onClick={handleDecline} variant="outline" size="sm">Recusar</Button>
        </div>
      </div>
    </div>
  );
}
