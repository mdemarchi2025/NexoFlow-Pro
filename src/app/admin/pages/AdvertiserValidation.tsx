import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Eye, ShieldCheck } from "lucide-react";

// Exemplo de dados que virão do Firestore (Coleção: advertisers)
const pendingAdvertisers = [
  {
    id: "adv_01",
    tradeName: "Supermercado Jacareí",
    cnpj: "00.123.456/0001-99",
    repName: "Marcos Silva",
    status: "pending_validation"
  },
  {
    id: "adv_02",
    tradeName: "Urban Coffee",
    cnpj: "11.222.333/0001-88",
    repName: "Ana Paula",
    status: "pending_validation"
  }
];

export default function AdvertiserValidationPage() {
  return (
    <div className="p-8 space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Validação de Anunciantes</h1>
          <p className="text-muted-foreground">Analise a documentação e aprove o acesso à plataforma.</p>
        </div>
        <Badge variant="outline" className="text-orange-600 border-orange-600">
          {pendingAdvertisers.length} Pendentes
        </Badge>
      </header>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>Representante</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingAdvertisers.map((adv) => (
                <TableRow key={adv.id}>
                  <TableCell className="font-medium">{adv.tradeName}</TableCell>
                  <TableCell>{adv.cnpj}</TableCell>
                  <TableCell>{adv.repName}</TableCell>
                  <TableCell>
                    <Badge className="bg-yellow-100 text-yellow-800 border-none">
                      Pendente
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="sm" title="Ver detalhes">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-green-600 hover:bg-green-700"
                      title="Aprovar e Liberar Contrato"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" /> Aprovar
                    </Button>
                    <Button variant="destructive" size="sm" title="Rejeitar">
                      <XCircle className="w-4 h-4 mr-2" /> Rejeitar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="bg-slate-50 p-4 rounded-lg flex items-center gap-3 border border-slate-200">
        <ShieldCheck className="text-slate-400" />
        <p className="text-xs text-slate-500 italic">
          Ao clicar em "Aprovar", o sistema libera o acesso do anunciante para criar campanhas e dispara o gatilho de conformidade para o contrato digital.
        </p>
      </div>
    </div>
  );
}