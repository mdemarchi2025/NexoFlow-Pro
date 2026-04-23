'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Copy, ServerCrash, ShieldAlert } from 'lucide-react';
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
    console.error("Erro Global Capturado:", error);
  }, [error]);
  
  const isPermissionError = error.name === 'FirebaseError' && 
                            (error.message.includes('permission-denied') || 
                             error.message.includes('Missing or insufficient permissions'));

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copiado!" });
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
                    {isPermissionError ? 'Ação Necessária: Permissões de Admin' : 'Ocorreu um Erro Inesperado'}
                  </CardTitle>
                  <CardDescription>
                    {isPermissionError
                      ? 'Seu acesso foi negado. Siga os passos abaixo para resolver.'
                      : 'Nossa equipe foi notificada. Por favor, tente novamente.'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {isPermissionError ? (
                 <div className="space-y-6">
                    <Alert variant="destructive">
                        <AlertTitle>Causa Provável: Chave de Segurança Não Sincronizada</AlertTitle>
                        <AlertDescription>
                          <p>Sua conta precisa da permissão de administrador no Auth (Custom Claim) e no Firestore.</p>
                        </AlertDescription>
                    </Alert>

                     <div className="text-sm bg-muted p-4 rounded-lg space-y-4">
                       <h3 className="font-semibold flex items-center gap-2">
                         <ShieldAlert className="h-4 w-4 text-amber-500" /> 
                         Como Resolver (Passo a Passo)
                       </h3>
                        <ol className="list-decimal list-inside space-y-3">
                           <li>
                              Abra o terminal no Studio e rode:
                              <div className="my-2 p-2 bg-slate-800 text-slate-200 rounded-md flex items-center justify-between">
                                  <code className="font-mono text-xs">npm run set-admin -- SEU_UID</code>
                                  <Button onClick={() => copyToClipboard('npm run set-admin -- ')} variant="ghost" size="sm" className="h-auto p-1">
                                      <Copy className="h-4 w-4" />
                                  </Button>
                              </div>
                           </li>
                           <li className="text-amber-600 font-medium">
                           Se o comando acima der erro de "insufficient permission", acesse o Console do Google Cloud {'>'} IAM e garanta que sua Service Account tem o papel de "Firebase Admin".
                           </li>
                           <li>Após o sucesso, faça <strong>Logout e Login</strong> no aplicativo.</li>
                        </ol>
                     </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p>Ocorreu um erro técnico inesperado. Por favor, tente recarregar a página.</p>
                  <Alert>
                      <AlertTitle>Detalhes do Erro:</AlertTitle>
                      <AlertDescription className="mt-2 text-xs font-mono break-words">
                        {error?.message || 'Erro de runtime não especificado.'}
                      </AlertDescription>
                  </Alert>
                </div>
              )}

              <div className="flex gap-4">
                <Button onClick={() => reset()} className="flex-1">Tentar Novamente</Button>
                <Button variant="outline" onClick={() => window.location.href = '/'} className="flex-1">Voltar ao Início</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </body>
    </html>
  );
}
