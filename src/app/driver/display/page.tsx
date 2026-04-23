'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, ArrowLeft, Wrench } from "lucide-react";
import Link from "next/link";

export default function MediaPlayPage() {
    return (
        <Card>
            <CardHeader>
                 <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <PlayCircle className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle>Média-Play</CardTitle>
                            <CardDescription>O painel de controle para a sua tela de mídia.</CardDescription>
                        </div>
                    </div>
                     <Button variant="outline" asChild>
                        <Link href="/driver/dashboard">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Voltar ao Painel
                        </Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-96">
                    <Wrench className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-2xl font-bold mb-2">Em Construção</p>
                    <p className="text-muted-foreground max-w-md">
                        Esta funcionalidade, que permitirá a você interagir com a tela de mídia do seu veículo, está sendo finalizada pela nossa equipe de engenharia e estará disponível em breve.
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}
