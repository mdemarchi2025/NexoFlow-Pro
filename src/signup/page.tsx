// User Cliente. Página de cadastro que captura os dados iniciais do usuário, cria a conta no Firebase Auth e envia o e-mail de verificação.
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { UserType } from '@/types/user';

const formSchema = z.object({
  firstName: z.string().min(1, 'O nome é obrigatório.'),
  lastName: z.string().min(1, 'O sobrenome é obrigatório.'),
  email: z.string().email('Por favor, insira um endereço de e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres.'),
  confirmPassword: z.string().min(6, "A confirmação de senha é obrigatória."),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não correspondem.",
  path: ["confirmPassword"],
});


const profileTitles: Record<string, string> = {
    advertiser: "Anunciante",
    agency: "Agência",
    driver: "Motorista",
    passenger: "Passageiro",
    candidato: "Candidato",
    investor: "Investidor",
    default: "Usuário",
};

function SignupFormComponent() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userType, setUserType] = useState<UserType | null>(null);

  const { auth } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const typeFromUrl = searchParams.get('type') as UserType;
    if (typeFromUrl && profileTitles[typeFromUrl]) {
        setUserType(typeFromUrl);
    } else {
        router.replace('/perfil');
    }
  }, [searchParams, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    if (!auth || !userType || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Erro de Configuração',
        description: 'Serviços de autenticação ou tipo de perfil indisponíveis.',
      });
      setIsLoading(false);
      return;
    }
    
    try {
      // 1. Criar o usuário no Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // 2. Criar um perfil básico na coleção unificada 'users'
      const userDocRef = doc(firestore, 'users', user.uid);
      const profileData = {
          id: user.uid,
          email: values.email,
          firstName: values.firstName,
          lastName: values.lastName,
          userType: userType,
          profileStatus: 'pending_completion' as const,
          createdAt: new Date().toISOString(),
      };
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('provisionalFirstName', values.firstName);
        localStorage.setItem('provisionalLastName', values.lastName);
      }
      
      await setDoc(userDocRef, profileData);

      // 3. Enviar e-mail de verificação
      await sendEmailVerification(user);

      toast({
        title: 'Cadastro Quase Completo!',
        description: 'Enviamos um e-mail de verificação para você. Por favor, confirme seu e-mail antes de fazer login.',
        duration: 10000,
      });

      router.push('/login');

    } catch (error: any) {
      let title = 'Erro no Cadastro';
      let description = 'Ocorreu um erro inesperado. Por favor, tente novamente.';

      if (error.code === 'auth/email-already-in-use') {
        title = 'E-mail já cadastrado';
        description = 'Este e-mail já está em uso. Por favor, faça login ou use outro e-mail.';
      } else if (error.name === 'FirebaseError' && error.message.includes('permission-denied')) {
          const contextualError = new FirestorePermissionError({
            path: `users/${auth.currentUser?.uid || 'new_user'}`,
            operation: 'create',
            requestResourceData: { email: values.email, userType },
        });
        errorEmitter.emit('permission-error', contextualError);
        return; // A emissão do erro cuidará da exibição da falha.
      }
      
      console.error("Erro na criação da autenticação ou perfil:", error);
      toast({ variant: 'destructive', title, description });

    } finally {
      setIsLoading(false);
    }
  }

  if (!userType) {
    return <Loader2 className="h-8 w-8 animate-spin text-primary" />;
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Crie sua Conta de {profileTitles[userType] || profileTitles.default}</CardTitle>
        <CardDescription>
          Preencha seus dados para começar a usar a plataforma.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu nome" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sobrenome</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu sobrenome" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="seu@email.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                        <div className="relative">
                        <Input type={showPassword ? 'text' : 'password'} placeholder="Mínimo 6 caracteres" {...field} />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        </div>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Confirmar Senha</FormLabel>
                    <FormControl>
                        <div className="relative">
                        <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Repita a senha" {...field} />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        </div>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Cadastrar e Enviar E-mail de Verificação
            </Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
          Já tem uma conta?{' '}
          <Link href="/login" className="underline">
            Faça login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SignupPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
             <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-primary" />}>
                <SignupFormComponent />
            </Suspense>
        </div>
    )
}
