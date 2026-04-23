
'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCollection, useFirestore } from "@/firebase";
import { collection } from "firebase/firestore";
import { useMemo } from "react";
import { Loader2 } from "lucide-react";


interface Voucher {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
}

export default function ShopVouchersPage() {
    const firestore = useFirestore();
    
    const vouchersQuery = useMemo(() => {
        if (!firestore) return null;
        return collection(firestore, "vouchers");
    }, [firestore]);

    const { data: vouchers, isLoading } = useCollection<Voucher>(vouchersQuery);

    return (
        <div className="space-y-6">
            <Card className="border-none shadow-none">
                <CardHeader>
                <div className="flex items-center gap-4">
                    <Tag className="h-8 w-8 text-primary" />
                    <div>
                        <CardTitle className="text-2xl">ShopVouchers</CardTitle>
                        <CardDescription>Responda pesquisas rápidas, ganhe descontos e economize em suas lojas favoritas.</CardDescription>
                    </div>
                </div>
                </CardHeader>
            </Card>

            {isLoading && (
                 <div className="flex h-64 w-full items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            )}

            {!isLoading && (!vouchers || vouchers.length === 0) && (
                <Card>
                    <CardContent className="pt-6 text-center text-muted-foreground">
                        Nenhum voucher disponível no momento. Volte em breve!
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vouchers?.map((voucher) => (
                    <Card key={voucher.id} className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="relative h-48 w-full">
                            <Image src={voucher.imageUrl} alt={voucher.title} fill className="object-cover" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-lg">{voucher.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <p className="text-sm text-muted-foreground">{voucher.description}</p>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" asChild>
                                <Link href={`/passenger/shop-vouchers/${voucher.id}`}>
                                    Obter Voucher <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
