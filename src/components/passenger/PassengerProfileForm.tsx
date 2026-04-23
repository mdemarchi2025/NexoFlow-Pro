'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { useEffect, useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserAddress } from "@/types/user";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateReferralCode } from "@/services/user-service";

const profileSchema = z.object({
  firstName: z.string().min(1, 'O nome é obrigatório.'),
  lastName: z.string().min(1, 'O sobrenome é obrigatório.'),
  phone: z.string().optional(),
  referredBy: z.string().nullable().optional(),
  maritalStatus: z.string().min(1, "O estado civil é obrigatório."),
  
  addressStreet: z.string().min(1, 'O nome da rua é obrigatório.'),
  addressNumber: z.string().min(1, 'O número é obrigatório.'),
  addressComplement: z.string().optional(),
  addressNeighborhood: z.string().min(1, 'O bairro é obrigatório.'),
  addressCity: z.string().min(1, 'A cidade é obrigatória.'),
  addressState: z.string().min(2, 'UF inválido.').max(2, 'UF inválido.'),
  addressZip: z.string().min(8, 'CEP inválido.').max(9, 'CEP inválido.'),

  consentContact: z.boolean().refine(value => value === true, { message: "Você deve aceitar este termo para continuar." }),
  consentIdentity: z.boolean().refine(value => value === true, { message: "Você deve declarar sua identidade para continuar." }),
  consentAgreement: z.boolean().refine(value => value === true, { message: "Você deve aceitar os termos e condições para continuar." }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function PassengerProfileForm() {
  const { toast } = useToast();
  const { user, profile, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCodeFromURL = searchParams.get('ref');

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      maritalStatus: '',
      referredBy: '',
      addressStreet: '',
      addressNumber: '',
      addressComplement: '',
      addressNeighborhood: '',
      addressCity: '',
      addressState: '',
      addressZip: '',
      consentContact: false,
      consentIdentity: false,
      consentAgreement: false,
    }
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phoneNumber || '',
        maritalStatus: profile.maritalStatus || '',
        referredBy: refCodeFromURL || profile.referredBy || '',
        addressStreet: profile.address?.street || '',
        addressNumber: profile.address?.number || '',
        addressComplement: profile.address?.complement || '',
        addressNeighborhood: profile.address?.neighborhood || '',
        addressCity: profile.address?.city || '',
        addressState: profile.address?.state || '',
        addressZip: profile.address?.zip || '',
        consentContact: profile.consent?.contact || false,
        consentIdentity: profile.consent?.identity || false,
        consentAgreement: profile.consent?.agreement || false,
      });
    } else if (user && !profile) {
        const provisionalFirstName = localStorage.getItem('provisionalFirstName') || '';
        const provisionalLastName = localStorage.getItem('provisionalLastName') || '';
        form.reset({
            ...form.getValues(),
            firstName: provisionalFirstName,
            lastName: provisionalLastName,
            referredBy: refCodeFromURL || '',
        });
    }
  }, [profile, user, refCodeFromURL, form]);

  async function onSubmit(values: ProfileFormValues) {
    if (!user || !firestore) {
        toast({ variant: "destructive", title: "Erro de Autenticação", description: "Sessão inválida. Por favor, faça login novamente." });
        return;
    }
    setIsLoading(true);

    const userDocRef = doc(firestore, "users", user.uid);
    
    const dataToSave = {
        id: user.uid,
        email: user.email,
        userType: 'passenger' as const,
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: values.phone,
        maritalStatus: values.maritalStatus,
        address: {
            street: values.addressStreet,
            number: values.addressNumber,
            complement: values.addressComplement,
            neighborhood: values.addressNeighborhood,
            city: values.addressCity,
            state: values.addressState,
            zip: values.addressZip,
        } as UserAddress,
        referredBy: values.referredBy || null,
        referralCode: profile?.referralCode || await generateReferralCode(),
        referralCredited: false,
        consent: {
            contact: values.consentContact,
            identity: values.consentIdentity,
            agreement: values.consentAgreement,
            timestamp: new Date().toISOString(),
        },
        profileStatus: 'active' as const,
        updatedAt: new Date().toISOString(),
        createdAt: profile?.createdAt || new Date().toISOString(),
    };

    setDoc(userDocRef, dataToSave, { merge: true })
        .then(async () => {
            toast({
                title: "Cadastro Concluído!",
                description: "Seu perfil de passageiro está completo. Aproveite a plataforma!",
            });

            if (user) {
              await user.reload();
            }

            localStorage.removeItem('provisionalFirstName');
            localStorage.removeItem('provisionalLastName');
            localStorage.removeItem('selectedUserType');
            router.replace('/auth-check');
        })
        .catch((serverError) => {
            const contextualError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', contextualError);
        })
        .finally(() => {
            setIsLoading(false);
        });
  }

    if (isUserLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className='text-muted-foreground ml-4'>Carregando dados do perfil...</p>
            </div>
        );
    }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <Card>
          <CardHeader>
            <CardTitle>Complete seu Perfil de Passageiro</CardTitle>
            <CardDescription>Seus dados de nome, sobrenome e e-mail foram preenchidos automaticamente. Complete o restante para começar a usar.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField name="firstName" control={form.control} render={({ field }) => (
                  <FormItem><FormLabel>Nome</FormLabel><FormControl><Input placeholder="Seu nome" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField name="lastName" control={form.control} render={({ field }) => (
                  <FormItem><FormLabel>Sobrenome</FormLabel><FormControl><Input placeholder="Seu sobrenome" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input placeholder="seu@email.com" value={user?.email || ''} readOnly disabled />
                  </FormControl>
                </FormItem>
               <FormField name="phone" control={form.control} render={({ field }) => (
                  <FormItem><FormLabel>Telefone (Opcional)</FormLabel><FormControl><Input placeholder="(11) 99999-9999" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <FormField control={form.control} name="maritalStatus" render={({ field }) => (
                <FormItem><FormLabel>Estado Civil</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value || ''}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="Solteiro(a)">Solteiro(a)</SelectItem>
                        <SelectItem value="Casado(a)">Casado(a)</SelectItem>
                        <SelectItem value="Divorciado(a)">Divorciado(a)</SelectItem>
                        <SelectItem value="Viúvo(a)">Viúvo(a)</SelectItem>
                        <SelectItem value="Outro">Outro</SelectItem>
                    </SelectContent>
                </Select><FormMessage /></FormItem>
              )}/>
            </div>
             <FormField name="referredBy" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Código de Indicação (Opcional)</FormLabel><FormControl><Input placeholder="insira o código de quem lhe indicou, caso tenha!" {...field} value={field.value ?? ''} /></FormControl><FormDescription>Se alguém te indicou, insira o código aqui para ganhar bônus!</FormDescription><FormMessage /></FormItem>
             )}/>
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Endereço</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <FormField name="addressStreet" control={form.control} render={({ field }) => (
                        <FormItem className="col-span-6 md:col-span-4"><FormLabel>Endereço</FormLabel><FormControl><Input placeholder="Avenida Brasil" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField name="addressNumber" control={form.control} render={({ field }) => (
                        <FormItem className="col-span-3 md:col-span-2"><FormLabel>Número</FormLabel><FormControl><Input placeholder="1500" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField name="addressComplement" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Complemento</FormLabel><FormControl><Input placeholder="Apto 101" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField name="addressNeighborhood" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Bairro</FormLabel><FormControl><Input placeholder="Centro" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField name="addressCity" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Cidade</FormLabel><FormControl><Input placeholder="São Paulo" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField name="addressState" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Estado (UF)</FormLabel><FormControl><Input placeholder="SP" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField name="addressZip" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>CEP</FormLabel><FormControl><Input placeholder="01000-000" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Privacidade e Consentimento</CardTitle>
                 <CardDescription>
                    Leia nossa <Link href="/privacy" className="font-medium text-primary hover:underline" target="_blank">Política de Privacidade</Link>.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <FormField control={form.control} name="consentContact" render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>Entendo que a OpenMid pode entrar em contato comigo sobre minha conta.</FormLabel><FormMessage />
                        </div>
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="consentIdentity" render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>Eu declaro que sou a pessoa identificada nesta conta.</FormLabel><FormMessage />
                        </div>
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="consentAgreement" render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>Concordo com os termos e condições do Acordo de Passageiro.</FormLabel><FormMessage />
                        </div>
                    </FormItem>
                )}/>
            </CardContent>
        </Card>

        <div className="flex justify-end">
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Finalizar Cadastro e Começar a Usar
            </Button>
        </div>
      </form>
    </Form>
  );
}
