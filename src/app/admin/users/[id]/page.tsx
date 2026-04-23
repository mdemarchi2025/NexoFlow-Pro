'use client';

import { useMemo, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Mail, Phone, Building, Trash2, QrCode, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useFirestore, useDoc, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { UserProfile, ProfileStatus } from '@/types/user';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import { cn } from '@/lib/utils';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteUserAction, generateUserReferralCodeAction, notifyUserStatusUpdateAction } from '../actions';

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
  active: 'default',
  pending_approval: 'secondary',
  em_analise: 'secondary',
  pending_completion: 'destructive',
  rejected: 'destructive',
  suspended: 'destructive',
};

const statusLabelMap: { [key: string]: string } = {
  active: 'Ativo',
  pending_approval: 'Pendente',
  pending_completion: 'Incompleto',
  em_analise: 'Em Análise',
  rejected: 'Rejeitado',
  suspended: 'Suspenso',
};

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value?: string | null }) {
    if (!value) return null;
    return (
        <div className="flex items-center gap-3">
            <div className="text-muted-foreground">{icon}</div>
            <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium">{value}</p>
            </div>
        </div>
    );
}

export default function UserDetailPage() {
  const params = useParams();
  const userId = params.id as string;
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingCID, setIsGeneratingCID] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const userDocRef = useMemo(() => {
    if (!userId || !firestore) return null;
    return doc(firestore, 'users', userId);
  }, [userId, firestore]);

  const { data: user, isLoading } = useDoc<UserProfile>(userDocRef);

  const referralLink = useMemo(() => {
    if (!user?.referralCode) return '';
    const baseUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}` : 'https://nexoflow.com.br';
    return `${baseUrl}/signup?type=passenger&ref=${user.referralCode}`;
  }, [user]);

  const handleStatusUpdate = async (newStatus: ProfileStatus) => {
    if (!userDocRef || !user) return;
    setIsUpdating(true);

    setDoc(userDocRef, { profileStatus: newStatus }, { merge: true })
        .then(async () => {
            await notifyUserStatusUpdateAction(user.id, newStatus);
            toast({ title: "Status Atualizado!", description: "Usuário notificado por e-mail." });
        })
        .catch(serverError => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'update',
                requestResourceData: { profileStatus: newStatus },
            }));
        })
        .finally(() => setIsUpdating(false));
  }

  const handleGenerateCID = async () => {
    if (!user) return;
    setIsGeneratingCID(true);
    try {
        const result = await generateUserReferralCodeAction(user.id);
        if (result.success) {
            toast({ title: "CID Gerado!", description: "O QRCode agora está disponível." });
        } else {
            toast({ variant: "destructive", title: "Erro ao gerar", description: result.message });
        }
    } finally {
        setIsGeneratingCID(false);
    }
  }

  if (isLoading) return <div className="flex h-64 w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user && !isLoading) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild><Link href="/admin/users"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="text-2xl font-bold">Detalhes do Usuário</h1></div>
      </div>
      
      {user && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src={user.photoURL} />
                                <AvatarFallback>{user.firstName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle>{user.firstName} {user.lastName}</CardTitle>
                                <div className="flex gap-2 mt-1">
                                    <Badge variant="outline" className="capitalize">{user.userType}</Badge>
                                    <Badge variant={statusVariantMap[user.profileStatus] || 'outline'}>{statusLabelMap[user.profileStatus]}</Badge>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button onClick={() => handleStatusUpdate('active')} disabled={isUpdating || user.profileStatus === 'active'} size="sm">Aprovar</Button>
                            <Button variant="outline" onClick={() => handleStatusUpdate('rejected')} disabled={isUpdating || user.profileStatus === 'rejected'} size="sm">Rejeitar</Button>
                            <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)} size="sm"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-6 border-t">
                        <DetailItem icon={<Mail className="h-4 w-4" />} label="E-mail" value={user.email} />
                        <DetailItem icon={<Phone className="h-4 w-4" />} label="Telefone" value={user.phoneNumber} />
                        <DetailItem icon={<Building className="h-4 w-4" />} label="Empresa" value={user.companyName} />
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card className={cn("border-2", !user.referralCode ? "border-amber-500/50" : "border-primary/20")}>
                    <CardHeader className="pb-2"><CardTitle className="text-lg">Código de Indicação (CID)</CardTitle></CardHeader>
                    <CardContent className="flex flex-col items-center py-6">
                        {user.referralCode ? (
                            <>
                                <div className="p-4 bg-white rounded-lg border mb-4"><QRCodeSVG value={referralLink} size={180} /></div>
                                <p className="text-xs font-mono font-bold mb-4">{user.referralCode}</p>
                                <Button variant="outline" size="sm" className="w-full" onClick={() => { navigator.clipboard.writeText(referralLink); toast({ title: "Copiado!" }); }}>Copiar Link</Button>
                            </>
                        ) : (
                            <div className="text-center space-y-4">
                                <AlertTriangle className="h-8 w-8 text-amber-600 mx-auto" />
                                <p className="text-sm text-muted-foreground">Este usuário ainda não possui um código de indicação gerado.</p>
                                <Button className="w-full" onClick={handleGenerateCID} disabled={isGeneratingCID}>
                                    {isGeneratingCID ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <QrCode className="mr-2 h-4 w-4" />} Gerar CID Agora
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
      )}

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Excluir Usuário?</AlertDialogTitle><AlertDialogDescription>Esta ação removerá o acesso e os dados permanentemente.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={async () => {
                    setIsDeleting(true);
                    await deleteUserAction(user!.id);
                    router.push('/admin/users');
                }} disabled={isDeleting} className="bg-destructive">Confirmar</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}