/**
 * CAMINHO: src/features/admin/components/RuleForm.tsx
 * FINALIDADE: Formulário para criar novas condições e ações (Sua Imagem 1).
 */

'use client';

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RuleForm() {
  return (
    <div className="grid grid-cols-2 gap-6 p-4">
      <div className="space-y-4">
        <div>
          <Label>Nome da Regra</Label>
          <Input placeholder="Ex: Alerta de Motorista Offline" />
        </div>
        <div>
          <Label>Tipo da Regra</Label>
          <Select defaultValue="automatic">
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="automatic">Automática</SelectItem>
              <SelectItem value="manual">Manual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Descrição</Label>
          <Textarea placeholder="Descreva o propósito desta regra..." className="h-[120px]" />
        </div>
        <div>
          <Label>Status</Label>
          <RadioGroup defaultValue="ativa" className="flex gap-4">
            <div className="flex items-center space-x-2"><RadioGroupItem value="ativa" /> <Label>Ativa</Label></div>
            <div className="flex items-center space-x-2"><RadioGroupItem value="inativa" /> <Label>Inativa</Label></div>
          </RadioGroup>
        </div>
      </div>
      
      {/* Aqui entrariam os campos de Adicionar Condições e Ações que você desenhou */}
    </div>
  );
}