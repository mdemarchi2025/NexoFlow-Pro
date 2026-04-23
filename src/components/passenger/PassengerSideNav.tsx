
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Tv, Music, Shirt, Baby, X, QrCode, Power, Sun, Volume2, Loader2, Star, VolumeX } from 'lucide-react';
import { useUser } from '@/firebase';
import { QRCodeSVG } from 'qrcode.react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface PassengerSideNavProps {
  onExit: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function PassengerSideNav({ onExit, isMuted, onToggleMute }: PassengerSideNavProps) {
  const { profile, isUserLoading } = useUser();
  const { toast } = useToast();
  const [referralLink, setReferralLink] = useState('');

  useEffect(() => {
    if (profile?.referralCode) {
      const baseUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}` : '';
      setReferralLink(`${baseUrl}/signup?type=passenger&ref=${profile.referralCode}`);
    }
  }, [profile]);

  const copyToClipboard = () => {
    if (!referralLink) {
        toast({
            variant: 'destructive',
            title: "Link Indisponível",
            description: "Não foi possível copiar o link de indicação.",
        });
        return;
    };
    navigator.clipboard.writeText(referralLink);
    toast({
        title: "Link Copiado!",
        description: "O link de indicação foi copiado para a área de transferência.",
    });
  }

  const categories = [
    { label: "TV & Cinema", icon: <Tv /> },
    { label: "Música", icon: <Music /> },
    { label: "Moda & Beleza", icon: <Shirt /> },
    { label: "Infantil", icon: <Baby /> },
  ];

  return (
    <div className="flex-shrink-0 bg-black/50 rounded-md p-2 space-y-2">
        <div className="bg-blue-600 text-white rounded-md p-2 text-center font-semibold flex items-center justify-center gap-2">
            <Star className="h-5 w-5"/>
            <span>Interaja com as campanhas e ganhe NexoPoints!</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
            {categories.map((cat, index) => (
                <Button key={index} variant="secondary" className="flex flex-col h-20 w-full items-center justify-center gap-1 text-xs">
                {cat.icon}
                <span>{cat.label}</span>
                </Button>
            ))}

            <Button variant="secondary" onClick={onToggleMute} className="flex flex-col h-20 w-full items-center justify-center gap-1 text-xs">
                {isMuted ? <VolumeX /> : <Volume2 />}
                <span>{isMuted ? 'Ligar Som' : 'Mudo'}</span>
            </Button>

            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="secondary" className="flex flex-col h-20 w-full items-center justify-center gap-1 text-xs">
                        <QrCode />
                        <span>Indicar Amigo</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>QR Code de Indicação</DialogTitle>
                        <DialogDescription>
                            Peça para seu amigo escanear este código para ganhar bônus de indicação!
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-4 py-4">
                        <div className="p-4 bg-white rounded-lg border">
                            {isUserLoading ? (
                                <div className="w-[256px] h-[256px] flex items-center justify-center">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                </div>
                            ) : referralLink ? (
                                <QRCodeSVG value={referralLink} size={256} />
                            ) : (
                                <div className="w-[256px] h-[256px] flex items-center justify-center bg-muted rounded-md">
                                    <p className="text-muted-foreground text-sm text-center p-4">Código indisponível. O motorista precisa completar o perfil.</p>
                                </div>
                            )}
                        </div>
                        {profile?.referralCode && (
                            <p className="font-bold text-lg">Código: <span className="font-mono bg-muted text-primary px-2 py-1 rounded">{profile.referralCode}</span></p>
                        )}
                        <Button onClick={copyToClipboard} disabled={!referralLink}>Copiar Link de Indicação</Button>
                    </div>
                </DialogContent>
            </Dialog>
            
            <Button variant="destructive" className="flex flex-col h-20 w-full items-center justify-center gap-1 text-xs" onClick={onExit}>
                <X />
                <span>Sair</span>
            </Button>
        </div>
    </div>
  );
}
