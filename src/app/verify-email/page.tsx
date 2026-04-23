'use client';

import { Suspense, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import { applyActionCode } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

function VerifyEmailComponent() {
  const { auth } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Aguardando serviço de autenticação...');

  useEffect(() => {
    const oobCode = searchParams.get('oobCode');

    if (!auth) {
      // O hook useAuth garante que o auth estará disponível, mas mantemos a guarda.
      return;
    }
    
    if (!oobCode) {
      setMessage('Código de verificação não encontrado na URL.');
      setStatus('error');
      return;
    }

    setMessage('Verificando seu e-mail...');

    const handleVerifyEmail = async () => {
      try {
        await applyActionCode(auth, oobCode);
        
        setStatus('success');
        setMessage('E-mail verificado com sucesso! Redirecionando para a página de login...');
        toast({
          title: 'E-mail Verificado!',
          description: 'Seu cadastro está completo. Por favor, faça o login para continuar.',
        });
        
        setTimeout(() => router.push('/login'), 3000);

      } catch (error: any) {
        console.error("Erro na verificação de e-mail:", error);
        setStatus('error');
        let description = 'O link pode ter expirado ou já ter sido utilizado. Tente se cadastrar novamente.';
        if(error.code === 'auth/invalid-action-code'){
            description = 'O código de verificação é inválido. O link pode ter expirado ou já ter sido usado.';
        }
        setMessage(description);
        toast({
          variant: 'destructive',
          title: 'Erro na Verificação',
          description: description,
        });
        setTimeout(() => router.push('/signup'), 4000);
      }
    };

    handleVerifyEmail();
  // A dependência foi corrigida para incluir searchParams.
  }, [auth, searchParams, router, toast]);

  return (
    <div className="flex flex-col items-center justify-center">
      {status === 'verifying' && <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />}
      {status === 'success' && <CheckCircle className="h-12 w-12 text-green-500 mb-4" />}
      {status === 'error' && <AlertTriangle className="h-12 w-12 text-destructive mb-4" />}
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle>Verificação de E-mail</CardTitle>
          <CardDescription>Estamos confirmando a autenticidade do seu e-mail. Por favor, aguarde.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />}>
            <VerifyEmailComponent />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
