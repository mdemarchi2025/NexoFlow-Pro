/** Formulário de Registro de Anunciante
 * src/features/advertiser/components/RegistrationForm.tsx
 */

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Building2, UserCheck, MapPinned, FileText } from "lucide-react";

export default function AdvertiserRegistrationForm() {
  // Estado para controlar o progresso do cadastro (Passo 1, 2 e 3)
  const [step, setStep] = useState(1);

  return (
    <Card className="w-full max-w-3xl mx-auto border-t-4 border-t-orange-600">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          {step === 1 && <><Building2 className="text-orange-600" /> Dados da Empresa</>}
          {step === 2 && <><MapPinned className="text-orange-600" /> Endereço Sede</>}
          {step === 3 && <><UserCheck className="text-orange-600" /> Representante Legal</>}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Passo {step} de 3 - Complete todos os dados para habilitar a assinatura via GOV.BR
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* PASSO 1: DADOS JURÍDICOS */}
        {step === 1 && (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="corporateName">Razão Social</Label>
              <Input id="corporateName" placeholder="Ex: Supermercado Jacareí LTDA" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" placeholder="00.000.000/0001-00" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tradeName">Nome Fantasia</Label>
                <Input id="tradeName" placeholder="Ex: Supermercado Jacareí" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">E-mail Financeiro</Label>
              <Input id="email" type="email" placeholder="financeiro@empresa.com.br" />
            </div>
          </div>
        )}

        {/* PASSO 2: ENDEREÇO */}
        {step === 2 && (
          <div className="grid gap-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 grid gap-2">
                <Label htmlFor="street">Logradouro</Label>
                <Input id="street" placeholder="Rua, Avenida..." />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="number">Número</Label>
                <Input id="number" placeholder="123" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="neighborhood">Bairro</Label>
                <Input id="neighborhood" placeholder="Centro" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="city">Cidade</Label>
                <Input id="city" value="Jacareí" readOnly className="bg-slate-50" />
              </div>
            </div>
          </div>
        )}

        {/* PASSO 3: REPRESENTANTE */}
        {step === 3 && (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="repName">Nome do Representante Legal</Label>
              <Input id="repName" placeholder="Nome completo conforme CPF" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="repCpf">CPF</Label>
              <Input id="repCpf" placeholder="000.000.000-00" />
            </div>
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
              <FileText className="text-blue-600 mt-1" />
              <p className="text-xs text-blue-800">
                Os dados acima serão utilizados para gerar o contrato eletrônico. 
                Certifique-se de que o representante possui conta ativa no <strong>GOV.BR</strong>.
              </p>
            </div>
          </div>
        )}

        {/* NAVEGAÇÃO */}
        <div className="flex justify-between mt-8">
          {step > 1 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              Voltar
            </Button>
          )}
          
          {step < 3 ? (
            <Button className="ml-auto bg-orange-600" onClick={() => setStep(step + 1)}>
              Próximo Passo
            </Button>
          ) : (
            <Button className="ml-auto bg-green-700 hover:bg-green-800">
              Finalizar Cadastro e Validar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}