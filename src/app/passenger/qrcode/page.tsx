
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/firebase";
import { QRCodeSVG } from 'qrcode.react';
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function PassengerQrCodePage() {
    const { profile, isUserLoading } = useUser();
    const { toast } = useToast();
    const [referralLink, setReferralLink] = useState('');

    useEffect(() => {
        if (profile?.referralCode) {
            const baseUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}` : '';
            // CORREÇÃO: Aponta para o signup de passageiro, pois um passageiro indica outro passageiro.
            setReferralLink(`${baseUrl}/signup?type=passenger&ref=${profile.referralCode}`);
        }
    }, [profile]);

    if (isUserLoading) {
        return (
             <div className="flex h-64 w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const referralCode = profile?.referralCode; // CID (Código de Indicação)

    const copyToClipboard = () => {
        if (!referralLink) {
             toast({
                variant: 'destructive',
                title: "Código Indisponível",
                description: "Não foi possível copiar o link pois seu código de indicação não foi encontrado.",
            });
            return;
        }
        navigator.clipboard.writeText(referralLink);
        toast({
            title: "Link Copiado!",
            description: "Seu link de indicação foi copiado para a área de transferência.",
        });
    }

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
                <CardTitle>Seu QR Code de Indicação</CardTitle>
                <CardDescription>
                    Use este QR Code para se identificar ou para que amigos possam se cadastrar com sua indicação e ambos ganharem bônus.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
                <div className="p-4 bg-white rounded-lg border">
                    {referralLink ? (
                        <QRCodeSVG value={referralLink} size={256} />
                    ) : (
                        <div className="w-[256px] h-[256px] flex items-center justify-center bg-muted rounded-md">
                            <p className="text-muted-foreground text-sm text-center p-4">Está faltando informações no seu cadastro para que possamos gerar seu QRCode.</p>
                        </div>
                    )}
                </div>
                <div className="w-full text-center">
                    <p className="text-sm text-muted-foreground">Ou compartilhe seu link de convite:</p>
                    <div className="mt-2 flex items-center gap-2">
                        <input type="text" value={referralLink || 'Carregando...'} readOnly className="w-full flex-1 p-2 border rounded-md bg-muted text-sm" />
                        <Button onClick={copyToClipboard} disabled={!referralLink}>Copiar</Button>
                    </div>
                </div>
                {referralCode && (
                    <div className="text-center">
                        <p className="font-bold text-lg">Seu Código (CID): <span className="font-mono bg-muted text-primary px-2 py-1 rounded">{referralCode}</span></p>
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}
