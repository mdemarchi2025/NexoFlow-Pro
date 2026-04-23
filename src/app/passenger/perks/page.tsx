

"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Gift, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PassengerPerksPage() {
    return (
        <Card>
            <CardHeader>
                 <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Gift className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle>Central de Vantagens do Passageiro</CardTitle>
                            <CardDescription>Descontos e benefícios exclusivos para você.</CardDescription>
                        </div>
                    </div>
                     <Button variant="outline" asChild>
                        <Link href="/passenger/dashboard">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Voltar
                        </Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-96">
                    <p className="text-2xl font-bold mb-2">Em Construção</p>
                    <p className="text-muted-foreground">Estamos trabalhando com nossos parceiros para trazer as melhores ofertas e descontos em restaurantes, lojas, serviços e muito mais. Volte em breve!</p>
                </div>
            </CardContent>
        </Card>
    )
}
