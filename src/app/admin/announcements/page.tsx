/**
 * CAMINHO: src/app/admin/announcements/page.tsx
 * FINALIDADE: Cadastro de notificações segmentadas.
 */

'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function AdminAnnouncementsPage() {
  return (
    <div className="p-6 max-w-2xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">Cadastrar Novo Aviso</h1>
      
      <div className="space-y-4 bg-white p-6 border rounded-xl shadow-sm">
        <div className="space-y-2">
          <label className="text-sm font-medium">Título do Aviso</label>
          <Input placeholder="Ex: Manutenção no Sistema" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Público-Alvo</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o perfil" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="drivers">Motoristas</SelectItem>
              <SelectItem value="advertisers">Anunciantes</SelectItem>
              <SelectItem value="passengers">Passageiros</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Conteúdo</label>
          <Textarea className="h-32" placeholder="Digite a mensagem..." />
        </div>

        <Button className="w-full bg-blue-600">Publicar Aviso</Button>
      </div>
    </div>
  );
}