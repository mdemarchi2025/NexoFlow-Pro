
'use client';

import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Mail, Send, Loader2, Users, Search, CheckCircle2, AlertCircle } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useFirestore, useCollection } from '@/firebase';
import { collection } from 'firebase/firestore';
import { UserProfile } from '@/types/user';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { sendEmailAction } from './actions';

const emailBlastSchema = z.object({
  subject: z.string().min(5, "O assunto deve ter pelo menos 5 caracteres."),
  message: z.string().min(10, "A mensagem deve ter pelo menos 10 caracteres."),
  sendToAll: z.boolean().default(false),
  targetUids: z.array(z.string()).optional(),
});

type EmailBlastFormValues = z.infer<typeof emailBlastSchema>;

export default function EmailBlastPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isSending, setIsSending] = useState(false);

  const usersQuery = useMemo(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersQuery);

  const form = useForm<EmailBlastFormValues>({
    resolver: zodResolver(emailBlastSchema),
    defaultValues: {
      subject: '',
      message: '',
      sendToAll: false,
      targetUids: [],
    },
  });

  const sendToAll = form.watch('sendToAll');
  const selectedUids = form.watch('targetUids') || [];

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(u => 
      (u.firstName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const toggleUser = (uid: string) => {
    const current = form.getValues('targetUids') || [];
    if (current.includes(uid)) {
      form.setValue('targetUids', current.filter(id => id !== uid));
    } else {
      form.setValue('targetUids', [...current, uid]);
    }
  };

  async function onSubmit(values: EmailBlastFormValues) {
    if (!values.sendToAll && values.targetUids?.length === 0) {
      toast({ variant: "destructive", title: "Nenhum destinatário", description: "Selecione pelo menos um usuário ou marque 'Enviar para Todos'." });
      return;
    }

    setIsSending(true);
    
    try {
      const result = await sendEmailAction({
        subject: values.subject,
        message: values.message,
        sendToAll: values.sendToAll,
        targetUids: values.targetUids || [],
      });

      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        form.reset({ subject: '', message: '', sendToAll: false, targetUids: [] });
      } else {
        toast({ variant: "destructive", title: "Falha no Envio", description: result.message });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Erro de Conexão", description: "Não foi possível completar a ação no servidor." });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="bg-primary/10 p-3 rounded-lg text-primary">
          <Mail className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Central de Comunicação</h1>
          <p className="text-muted-foreground text-sm">Envie e-mails e avisos para os usuários da plataforma.</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Compor Mensagem</CardTitle>
                <CardDescription>Preencha o conteúdo que será enviado aos destinatários.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assunto</FormLabel>
                      <FormControl><Input placeholder="Ex: Atualização Importante NexoFlow" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mensagem</FormLabel>
                      <FormControl><Textarea placeholder="Digite sua mensagem aqui..." rows={10} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex justify-end gap-4 border-t pt-6">
                 <Button type="submit" disabled={isSending} size="lg">
                    {isSending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando...</>
                    ) : (
                      <><Send className="mr-2 h-4 w-4" /> Enviar Agora</>
                    )}
                 </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" /> Destinatários
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="sendToAll"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-muted/50">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="cursor-pointer">Enviar para Todos</FormLabel>
                        <FormDescription>Marcando esta opção, todos os {users?.length || 0} usuários receberão o e-mail.</FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                {!sendToAll && (
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar usuários..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>

                    <ScrollArea className="h-[300px] border rounded-md p-4">
                      {isLoadingUsers ? (
                        <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                      ) : (
                        <div className="space-y-3">
                          {filteredUsers.map(user => (
                            <div key={user.id} className="flex items-center space-x-3">
                              <Checkbox 
                                id={user.id} 
                                checked={selectedUids.includes(user.id)} 
                                onCheckedChange={() => toggleUser(user.id)}
                              />
                              <div className="grid gap-0.5">
                                <label htmlFor={user.id} className="text-sm font-medium leading-none cursor-pointer">{user.firstName} {user.lastName}</label>
                                <p className="text-xs text-muted-foreground truncate max-w-[180px]">{user.email}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                    <div className="flex justify-between items-center text-xs text-muted-foreground px-1">
                        <span>{selectedUids.length} selecionados</span>
                        <Button variant="link" size="sm" className="h-auto p-0" onClick={() => form.setValue('targetUids', [])}>Limpar</Button>
                    </div>
                  </div>
                )}

                {sendToAll && (
                   <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-md border border-blue-100">
                      <CheckCircle2 className="h-4 w-4" />
                      Modo de envio em massa ativado.
                   </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-amber-50 border-amber-200">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-amber-800">
                        <AlertCircle className="h-4 w-4" /> Importante
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-[11px] text-amber-700 leading-relaxed">
                    No modo protótipo, o envio é simulado e os logs aparecem no terminal do servidor. Para produção, integre com um serviço de SMTP ou API de e-mail.
                </CardContent>
            </Card>
          </div>

        </form>
      </Form>
    </div>
  );
}
