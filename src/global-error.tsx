'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Copy, ServerCrash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { toast } = useToast();

  useEffect(() => {
    // Log do erro para depuração no console do desenvolvedor.
    console.error("Erro Global Capturado:", error);
  }, [error]);
  
  const isPermissionError = error.name === 'FirebaseError' && 
                            (error.message.includes('permission-denied') || 
                             error.message.includes('Missing or insufficient permissions') ||
                             (error as any).code === 'permission-denied');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copiado!",
        description: "O comando foi copiado para a área de transferência.",
      });
    });
  };

  return (
    <html>
      <body>
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <Card className="w-full max-w-3xl">
            <CardHeader>
              <div className="flex items-center gap-4">
                <ServerCrash className="h-10 w-10 text-destructive" />
                <div>
                  <CardTitle className="text-2xl">
                    {isPermissionError ? 'Ação Necessária: Sincronize suas Permissões' : 'Ocorreu um Erro Inesperado'}
                  </CardTitle>
                  <CardDescription>
                    {isPermissionError
                      ? 'Seu acesso foi negado pelo banco de dados. Siga os passos abaixo para resolver.'
                      : 'Nossa equipe foi notificada. Por favor, tente novamente.'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isPermissionError ? (
                 <div className="space-y-6">
                    <Alert variant="destructive">
                        <AlertTitle>Seu acesso foi negado. Causa provável:</AlertTitle>
                        <AlertDescription>
                          <p>Sua conta de usuário, embora registrada como 'admin' no banco de dados, ainda não possui a credencial de segurança (`Custom Claim`) que as regras do Firestore exigem para operações restritas.</p>
                        </AlertDescription>
                    </Alert>

                     <div className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                       <h3 className="font-semibold text-foreground mb-2">Passo Único: Sincronize sua Permissão de Administrador</h3>
                       <p className="mb-4">Para resolver isso permanentemente, você precisa executar um script seguro que atribui a permissão correta à sua conta. Siga os passos:</p>
                        <ol className="list-decimal list-inside space-y-2">
                           <li>
                              Abra um **novo terminal** na raiz do seu projeto.
                           </li>
                           <li>
                             Copie e cole o seguinte comando no terminal:
                              <div className="my-2 p-2 bg-slate-800 text-slate-200 rounded-md flex items-center justify-between">
                                  <code className="font-mono text-xs md:text-sm">npm run set-admin</code>
                                  <Button onClick={() => copyToClipboard('npm run set-admin')} variant="ghost" size="sm" className="text-slate-200 hover:bg-slate-700">
                                      <Copy className="mr-2 h-4 w-4" />
                                      Copiar
                                  </Button>
                              </div>
                           </li>
                           <li>Pressione Enter para executar. O script usará o UID definido no arquivo `setAdminClaim.js` e confirmará o sucesso.</li>
                           <li className="font-bold">Após o sucesso, volte ao aplicativo e faça logout e login novamente para ativar sua nova credencial.</li>
                        </ol>
                     </div>
                </div>
              ) : (
                <div>
                  <p className='mb-4'>Ocorreu um erro inesperado. Nossa equipe já foi notificada. Por favor, tente novamente.</p>
                  <Alert>
                      <AlertTitle>Detalhes do Erro:</AlertTitle>
                      <AlertDescription className="mt-2 text-xs font-mono break-words">
                        {error?.message || 'Nenhuma mensagem de erro disponível.'}
                      </AlertDescription>
                  </Alert>
                </div>
              )}

              <Button onClick={() => reset()} className="mt-6 w-full">
                Tentar Novamente
              </Button>
            </CardContent>
          </Card>
        </div>
      </body>
    </html>
  );
}
