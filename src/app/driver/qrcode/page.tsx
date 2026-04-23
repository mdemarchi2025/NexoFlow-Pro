// User Cliente. Página que exibe o QR Code de indicação do motorista.
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/firebase";
import { QRCodeSVG } from 'qrcode.react';
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useMemo } from "react";

/**
 * Página do QR Code do Motorista.
 * 
 * Exibe um QR Code grande com o link de indicação do motorista.
 * Este link direciona novos passageiros para a página de cadastro, já com o código
 * de referência do motorista preenchido. Também exibe o código de texto e permite
 * copiar o link para a área de transferência.
 */
export default function DriverQrCodePage() {
    const { profile, isUserLoading } = useUser();
    const { toast } = useToast();
    const [referralLink, setReferralLink] = useState('');

    const referralCode = useMemo(() => {
        if (profile && 'referralCode' in profile && typeof profile.referralCode === 'string') {
            return profile.referralCode;
        }
        return null;
    }, [profile]);

    // Efeito que constrói o link de indicação assim que o perfil é carregado.
    useEffect(() => {
        if (referralCode) {
            const baseUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}` : '';
            // O link aponta para a página de signup de passageiro, com o código de referência.
            setReferralLink(`${baseUrl}/signup?type=passenger&ref=${referralCode}`);
        }
    }, [referralCode]);


    if (isUserLoading) {
        return (
             <div className="flex h-64 w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    // Função para copiar o link de indicação para a área de transferência.
    const copyToClipboard = () => {
        if (!referralLink) {
            toast({
                variant: 'destructive',
                title: "Código Indisponível",
                description: "Não foi possível copiar o link pois o código de indicação não foi encontrado.",
            });
            return;
        };
        navigator.clipboard.writeText(referralLink);
        toast({
            title: "Link Copiado!",
            description: "Seu link de indicação foi copiado para a área de transferência.",
        });
    }

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
                <CardTitle>Indique e Ganhe</CardTitle>
                <CardDescription>
                    Peça para novos passageiros escanearem este QR Code para se cadastrarem com sua indicação. Cada cadastro vale pontos!
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
                <div className="p-4 bg-white rounded-lg border">
                    {referralLink ? (
                        <QRCodeSVG value={referralLink} size={256} />
                    ) : (
                        <div className="w-[256px] h-[256px] flex items-center justify-center bg-muted rounded-md">
                            <p className="text-muted-foreground text-sm text-center p-4">Seu código de indicação (CID) ainda não foi gerado. Complete seu perfil ou contate o suporte.</p>
                        </div>
                    )}
                </div>
                <div className="w-full text-center">
                    <p className="text-sm text-muted-foreground">Ou compartilhe seu link:</p>
                    <div className="mt-2 flex items-center gap-2">
                        <input type="text" value={referralLink || 'Código indisponível'} readOnly className="w-full flex-1 p-2 border rounded-md bg-muted text-sm" />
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