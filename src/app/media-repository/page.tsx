
// User Provedor. Página de teste para upload e visualização de mídias, externa ao fluxo de usuário.
'use client';

import { useState, useMemo, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, query, orderBy, doc, setDoc } from 'firebase/firestore';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, errorEmitter, FirestorePermissionError, useAuth } from '@/firebase';
import { Loader2, Upload, FileVideo, Trash2, Eye } from 'lucide-react';
import { signInAnonymously } from 'firebase/auth';
import { deleteMediaItemAction } from '@/services/media-service';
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

// Tipo para os metadados da mídia no Firestore
interface MediaItem {
    id: string;
    name: string;
    url: string;
    type: 'image' | 'video';
    createdAt: any;
    advertiserId: string;
}

// ID Fixo para o "anunciante de teste"
const TEST_ADVERTISER_ID = "90LC4pAXG8ezNmRcA5Xpx3vVAPg2";

export default function MediaRepositoryPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const { user, isUserLoading } = useUser();

  const [mediaName, setMediaName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);

  // Efeito para garantir que o usuário esteja logado anonimamente
  useEffect(() => {
    if (!isUserLoading && !user && auth) {
      signInAnonymously(auth).catch((error) => {
        console.error("Falha no login anônimo:", error);
        toast({ variant: 'destructive', title: 'Erro de Autenticação', description: 'Não foi possível iniciar uma sessão de teste.' });
      });
    }
  }, [isUserLoading, user, auth, toast]);

  // Hook para buscar as mídias do anunciante de teste no Firestore
  const mediaQuery = useMemo(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, `users/${TEST_ADVERTISER_ID}/media`),
      orderBy('createdAt', 'desc')
    );
  }, [firestore]);

  const { data: mediaItems, isLoading: isLoadingMedia } = useCollection<MediaItem>(mediaQuery);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || !mediaName) {
        toast({ variant: 'destructive', title: 'Campos Incompletos', description: 'Por favor, forneça um nome e selecione um arquivo.' });
        return;
    }
    if (!firestore || !user) {
      toast({ variant: 'destructive', title: 'Sessão inválida', description: 'Aguarde a inicialização da sessão de teste.' });
      return;
    }
    
    setIsUploading(true);
    setUploadProgress(0);

    const storage = getStorage();
    const filePath = `advertisers_media/${TEST_ADVERTISER_ID}/${uuidv4()}-${file.name}`;
    const storageRef = ref(storage, filePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
        'state_changed',
        (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
        },
        (error) => {
            console.error("Erro no upload:", error);
            const contextualError = new FirestorePermissionError({
                path: `advertisers_media/${TEST_ADVERTISER_ID}`,
                operation: 'create',
                requestResourceData: { name: mediaName },
            });
            errorEmitter.emit('permission-error', contextualError);
            setIsUploading(false);
        },
        async () => {
            try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                const mediaCollectionRef = collection(firestore, `users/${TEST_ADVERTISER_ID}/media`);
                
                const newDocRef = doc(mediaCollectionRef); // Gera um novo ID localmente
                await setDoc(newDocRef, {
                    id: newDocRef.id,
                    name: mediaName,
                    url: downloadURL,
                    path: filePath,
                    type: file.type.startsWith('video') ? 'video' : 'image',
                    size: file.size,
                    advertiserId: TEST_ADVERTISER_ID,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                    createdBy: user.uid,
                });

                toast({ title: 'Sucesso!', description: `Mídia "${mediaName}" enviada.` });
                setMediaName('');
                setFile(null);
            } catch (firestoreError) {
                 const contextualError = new FirestorePermissionError({
                    path: `users/${TEST_ADVERTISER_ID}/media`,
                    operation: 'create',
                    requestResourceData: { name: mediaName },
                });
                errorEmitter.emit('permission-error', contextualError);
            } finally {
                setIsUploading(false);
                setUploadProgress(0);
            }
        }
    );
  };

  const handleDelete = async () => {
    if (!deletingMediaId) return;

    const result = await deleteMediaItemAction(deletingMediaId, TEST_ADVERTISER_ID);

    if (result.success) {
        toast({ title: "Mídia Excluída", description: "O arquivo foi removido com sucesso." });
    } else {
        toast({ variant: "destructive", title: "Falha na Exclusão", description: result.message });
    }
    setDeletingMediaId(null);
  };

  return (
    <div className="container mx-auto py-12">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Repositório de Mídia (Teste)</CardTitle>
          <CardDescription>Use esta página para fazer upload de criativos e visualizá-los. Os arquivos são associados a um anunciante de teste.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6 bg-muted p-6 rounded-lg border">
            <div className="space-y-2">
                <Label htmlFor="mediaName">Nome do Criativo</Label>
                <Input 
                    id="mediaName"
                    placeholder="Ex: Anúncio de Natal" 
                    value={mediaName}
                    onChange={(e) => setMediaName(e.target.value)}
                    disabled={isUploading}
                />
            </div>
            <div className="space-y-2">
                 <Label htmlFor="file">Arquivo (Imagem ou Vídeo)</Label>
                 <Input 
                    id="file"
                    type="file" 
                    accept="image/*,video/*"
                    onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                    disabled={isUploading}
                />
            </div>
            
            {isUploading && (
                <div className="space-y-2">
                    <Label>Progresso do Upload</Label>
                    <Progress value={uploadProgress} />
                    <p className="text-xs text-muted-foreground">{Math.round(uploadProgress)}% concluído</p>
                </div>
            )}

            <Button type="submit" disabled={isUploading || isUserLoading}>
              {isUserLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Aguardando Sessão...</>
              ) : isUploading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Enviando...</>
              ) : (
                <><Upload className="mr-2 h-4 w-4" />Enviar Mídia</>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <Card className="max-w-4xl mx-auto mt-8">
        <CardHeader>
            <CardTitle>Mídias no Repositório</CardTitle>
        </CardHeader>
        <CardContent>
            {isLoadingMedia && (
                <div className="flex justify-center items-center h-32">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {mediaItems?.map(item => (
                    <Card key={item.id} className="group relative overflow-hidden">
                        <div className="aspect-square bg-muted flex items-center justify-center">
                            {item.type === 'image' ? (
                                <Image src={item.url} alt={item.name} fill className="object-cover" />
                            ) : (
                                <FileVideo className="h-12 w-12 text-muted-foreground" />
                            )}
                        </div>
                        <div className="p-3">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.type === 'image' ? 'Imagem' : 'Vídeo'}</p>
                        </div>
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="secondary" size="icon" asChild>
                                <a href={item.url} target="_blank" rel="noopener noreferrer"><Eye className="h-4 w-4" /></a>
                            </Button>
                            <Button variant="destructive" size="icon" onClick={() => setDeletingMediaId(item.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
            {!isLoadingMedia && (!mediaItems || mediaItems.length === 0) && (
                <p className="text-center text-muted-foreground py-8">Nenhuma mídia encontrada.</p>
            )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deletingMediaId} onOpenChange={() => setDeletingMediaId(null)}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                  <AlertDialogDescription>
                      Esta ação não pode ser desfeita. A mídia será removida permanentemente do Storage e do Firestore.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>Confirmar</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
