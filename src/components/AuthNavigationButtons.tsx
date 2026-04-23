
'use client';

import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import Link from 'next/link';

export function AuthNavigationButtons() {

  return (
    <>
      <Button variant="ghost" asChild>
        <Link href="/login">
            Entrar
        </Link>
      </Button>
      {/* O botão de cadastro agora é um Link direto para a página de perfil */}
      <Button asChild>
        <Link href="/perfil">
            Cadastre-se
        </Link>
      </Button>
    </>
  );
}
