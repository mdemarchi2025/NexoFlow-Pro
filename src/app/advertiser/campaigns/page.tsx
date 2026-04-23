// User Provedor. Página principal de gerenciamento de campanhas para o anunciante.
'use client';

import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusCircle, Loader2, Edit, Trash2, Eye, MoreHorizontal, CheckCircle, PauseCircle, Send } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, query, where, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Campaign } from '@/types/campaign';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';

// Funções utilitárias para mapear o status da campanha para variantes de cor e texto.
const getStatusVariant = (status: string) => {
    switch (status) {
        case 'active': return 'default';
        case 'paused': return 'secondary';
        case 'completed': return 'outline';
        case 'draft': return 'destructive';
        case 'pending_approval': return 'secondary';
        case 'rejected': return 'destructive';
        default: return 'outline';
    }
}

const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
        active: 'Ativa',
        paused: 'Pausada',
        completed: 'Concluída',
        draft: 'Rascunho (Pendente de Mídia)',
        pending_approval: 'Pendente de Aprovação',
        rejected: 'Rejeitada'
    };
    return labels[status] || status;
}

/**
 * Página de Gerenciamento de Campanhas do Anunciante.
 * 
 * Este componente de cliente permite que um anunciante logado visualize todas as suas
 * campanhas, veja seus status, edite rascunhos, submeta para aprovação, pause/reative
 * campanhas ativas e exclua rascunhos.
 */
export default function AdvertiserCampaignsPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  // Estados para controlar a interface do usuário
  const [isUpdating, setIsUpdating] = useState<string | null>(null); // Armazena o ID da campanha sendo atualizada para exibir um loader.
  const [viewingMedia, setViewingMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null); // Controla o dialog de visualização de mídia.
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null); // Controla o dialog de confirmação de exclusão.
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Memoiza a query do Firestore para buscar apenas as campanhas do anunciante logado.
  // Isso evita recriar a query a cada renderização.
  const campaignsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'campaigns'), where('advertiserId', '==', user.uid));
  }, [user, firestore]);

  // Hook para buscar os dados da coleção em tempo real.
  const { data: campaigns, isLoading: campaignsLoading } = useCollection<Campaign>(campaignsQuery);

  const isLoading = isUserLoading || campaignsLoading;

  // Função para atualizar o status de uma campanha (pausar/reativar).
  const handleUpdateStatus = async (campaignId: string, newStatus: 'active' | 'paused') => {
    if (!firestore) return;
    setIsUpdating(campaignId);

    const campaignRef = doc(firestore, 'campaigns', campaignId);
    
    setDoc(campaignRef, { status: newStatus }, { merge: true })
      .then(() => {
        toast({
          title: "Status da Campanha Atualizado!",
          description: `A campanha agora está ${newStatus === 'active' ? 'ativa' : 'pausada'}.`,
        });
      })
      .catch((serverError) => {
        // Em caso de falha (ex: regra de segurança), emite um erro contextual.
        const contextualError = new FirestorePermissionError({
            path: campaignRef.path,
            operation: 'update',
            requestResourceData: { status: newStatus },
        });
        errorEmitter.emit('permission-error', contextualError);
      })
      .finally(() => {
        setIsUpdating(null);
      });
  };

  // Função para excluir uma campanha (apenas rascunhos).
  const handleDelete = async (campaignId: string) => {
    if (!firestore) return;
    setIsUpdating(campaignId);

    const campaignRef = doc(firestore, 'campaigns', campaignId);
    
    deleteDoc(campaignRef)
      .then(() => {
        toast({
          title: "Rascunho Excluído!",
          description: "A campanha foi removida com sucesso.",
        });
      })
      .catch((serverError) => {
        const contextualError = new FirestorePermissionError({
            path: campaignRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', contextualError);
      })
      .finally(() => {
        setIsUpdating(null);
        setDeletingCampaignId(null);
      });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Suas Campanhas</CardTitle>
              <CardDescription>Gerencie, visualize e acompanhe o status de suas campanhas de mídia.</CardDescription>
            </div>
             <Button asChild>
                <Link href="/advertiser/pricing"><PlusCircle className="mr-2 h-4 w-4" /> Criar Nova Campanha</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome da Campanha</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead className="text-right">Orçamento</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && (!campaigns || campaigns.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      Nenhuma campanha criada ainda.
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && campaigns?.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell className="font-medium">{campaign.name}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(campaign.status)}>{getStatusLabel(campaign.status)}</Badge>
                    </TableCell>
                    <TableCell>
                      {isClient && campaign.startDate && campaign.endDate ? 
                        `${format(new Date(campaign.startDate), 'dd/MM/yy', { locale: ptBR })} - ${format(new Date(campaign.endDate), 'dd/MM/yy', { locale: ptBR })}`
                        : '...'
                      }
                    </TableCell>
                    <TableCell className="text-right">
                      R$ {(campaign.budget || 0).toLocaleString('pt-BR')}
                    </TableCell>
                    <TableCell className="text-center">
                         <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                      <span className="sr-only">Abrir menu</span>
                                      <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                  {/* Lógica condicional para exibir as ações corretas com base no status da campanha */}
                                  {campaign.status === 'draft' ? (
                                      <>
                                          <DropdownMenuItem asChild>
                                              <Link href={`/advertiser/campaigns/${campaign.id}/edit`}>
                                                  <Edit className="mr-2 h-4 w-4" />
                                                  <span>Editar Rascunho</span>
                                              </Link>
                                          </DropdownMenuItem>
                                           <DropdownMenuItem asChild>
                                               <Link href={`/advertiser/campaigns/${campaign.id}/upload`}>
                                                  <Send className="mr-2 h-4 w-4" />
                                                  <span>Enviar Mídia e Submeter</span>
                                               </Link>
                                           </DropdownMenuItem>
                                          <DropdownMenuSeparator />
                                          <DropdownMenuItem onClick={() => setDeletingCampaignId(campaign.id)} className="text-destructive">
                                              <Trash2 className="mr-2 h-4 w-4" />
                                              <span>Excluir Rascunho</span>
                                          </DropdownMenuItem>
                                      </>
                                  ) : (
                                      <>
                                          <DropdownMenuItem onClick={() => setViewingMedia({ url: campaign.mediaUrl, type: campaign.mediaType })} disabled={!campaign.mediaUrl}>
                                              <Eye className="mr-2 h-4 w-4" />
                                              <span>Ver Mídia</span>
                                          </DropdownMenuItem>
                                          {campaign.status === 'active' && (
                                              <DropdownMenuItem onClick={() => handleUpdateStatus(campaign.id, 'paused')} disabled={isUpdating === campaign.id}>
                                                  {isUpdating === campaign.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PauseCircle className="mr-2 h-4 w-4" />}
                                                  <span>Pausar Campanha</span>
                                              </DropdownMenuItem>
                                          )}
                                           {campaign.status === 'paused' && (
                                              <DropdownMenuItem onClick={() => handleUpdateStatus(campaign.id, 'active')} disabled={isUpdating === campaign.id}>
                                                  {isUpdating === campaign.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                                                  <span>Reativar Campanha</span>
                                              </DropdownMenuItem>
                                          )}
                                      </>
                                  )}
                              </DropdownMenuContent>
                          </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog para visualizar a mídia */}
       <Dialog open={!!viewingMedia} onOpenChange={() => setViewingMedia(null)}>
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Visualizador de Mídia</DialogTitle>
            </DialogHeader>
            {viewingMedia && (
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                    {viewingMedia.type === 'image' ? (
                        <Image src={viewingMedia.url} alt="Mídia da campanha" fill className="object-contain" />
                    ) : (
                        <video src={viewingMedia.url} controls autoPlay className="w-full h-full object-contain" />
                    )}
                </div>
            )}
        </DialogContent>
      </Dialog>
      
      {/* Dialog para confirmar a exclusão */}
      <AlertDialog open={!!deletingCampaignId} onOpenChange={() => setDeletingCampaignId(null)}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                      Esta ação não pode ser desfeita. Isso excluirá permanentemente o rascunho da sua campanha.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => deletingCampaignId && handleDelete(deletingCampaignId)}>Confirmar Exclusão</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
