'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, signOut, sendEmailVerification } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { processReferralCreditOnLogin, grantDailyLoginPoint } from '@/services/user-service';
import { ToastAction } from '@/components/ui/toast';
import { createSessionCookie } from '@/firebase/provider';
import { useAuth } from '@/firebase';

const formSchema = z.object({
  email: z.string().email('Por favor, insira um endereço de e-mail válido.'),
  password: z.string().min(1, 'A senha é obrigatória.'),
});

export default function LoginFormContent() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { auth } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    if (!auth) {
        toast({
            variant: "destructive",
            title: "Erro de Inicialização",
            description: "O serviço de autenticação não está pronto. Tente atualizar a página.",
        });
        setIsLoading(false);
        return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        const handleResend = async () => {
            try {
                await sendEmailVerification(user);
                toast({
                    title: "E-mail de Verificação Reenviado",
                    description: "Enviamos um novo link para o seu e-mail.",
                });
                await signOut(auth);
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Falha ao Reenviar",
                    description: "Não foi possível reenviar o e-mail. Tente novamente mais tarde.",
                });
            }
        };

        toast({
            variant: "destructive",
            title: "Verificação Necessária",
            description: "Seu e-mail ainda não foi verificado. Por favor, clique no link que enviamos para o seu e-mail.",
            duration: 10000,
            action: <ToastAction altText="Reenviar E-mail" onClick={handleResend}>Reenviar E-mail</ToastAction>,
        });
        
        await signOut(auth);
        setIsLoading(false);
        return; 
      }
      
      try {
          const idToken = await user.getIdToken(true);
          await createSessionCookie(idToken);
          
          processReferralCreditOnLogin(user.uid).catch(e => console.error("Referral process error:", e));
          grantDailyLoginPoint(user.uid).catch(e => console.error("Daily point error:", e));
          
          toast({
              title: "Login bem-sucedido!",
              description: "Redirecionando para o seu painel...",
          });
          
          router.push('/auth-check'); 
      } catch (sessionError: any) {
          console.error("Session Error:", sessionError);
          toast({
              variant: "destructive",
              title: "Erro de Sessão",
              description: "O servidor não conseguiu validar sua sessão. Isso pode ocorrer se o domínio não estiver autorizado ou se as variáveis de ambiente FIREBASE_PRIVATE_KEY não estiverem configuradas em produção.",
          });
      }

    } catch (error: any) {
        let errorMessage = "Ocorreu um erro inesperado. Verifique sua conexão e tente novamente.";
        
        if (error.code) {
            switch (error.code) {
                case 'auth/unauthorized-domain':
                    errorMessage = "Este domínio não está autorizado no console do Firebase. Adicione o endereço do site em Authentication > Settings > Authorized Domains.";
                    break;
                case 'auth/user-not-found':
                    errorMessage = "Usuário não encontrado. Verifique se o e-mail está correto.";
                    break;
                case 'auth/wrong-password':
                case 'auth/invalid-credential':
                    errorMessage = "Senha incorreta ou e-mail inválido.";
                    break;
                case 'auth/network-request-failed':
                    errorMessage = "Falha de rede. Verifique sua conexão com a internet.";
                    break;
                default:
                    errorMessage = `Falha de Autenticação: ${error.code.replace('auth/', '')}`;
            }
        }
      
      toast({ variant: "destructive", title: "Falha no Login", description: errorMessage });
      console.error("Login Error:", error);
      
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <Input placeholder="seu@email.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} placeholder="********" {...field} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading || !auth}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Entrando...
            </>
          ) : 'Entrar'}
        </Button>
      </form>
    </Form>
  );
}
