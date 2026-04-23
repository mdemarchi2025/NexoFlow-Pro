/**
 * CAMINHO: src/app/advertiser/profile/page.tsx
 * FINALIDADE: Versão completa para Anunciantes (PJ) integrada aos serviços.
 */

'use client';

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { uploadUserFile } from "@/features/users/services/storage.service";
import { AdvertiserService } from "@/features/advertiser/services/advertiser.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Camera } from "lucide-react";

export default function AdvertiserProfilePage() {
  const { user, profile } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Inicializa o formulário (Simplificado para o exemplo, use seus campos aqui)
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      companyName: profile?.companyName || "",
      cnpj: profile?.cnpj || "",
      photoURL: profile?.photoURL || ""
    }
  });

  // LÓGICA DE UPLOAD
  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const url = await uploadUserFile(user.uid, file, 'avatars');
      setValue('photoURL', url);
      toast({ title: "Foto carregada com sucesso!" });
    } catch (err) {
      toast({ title: "Erro no upload", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // LÓGICA DE SALVAR
  const onSubmit = async (data: any) => {
    if (!user) return;
    setLoading(true);
    try {
      await AdvertiserService.updateProfile(user.uid, data);
      toast({ title: "Perfil enviado para análise!" });
    } catch (err) {
      toast({ title: "Erro ao salvar dados", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold">Perfil do Anunciante</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Bloco de Foto */}
        <div className="flex flex-col items-center gap-4">
          <Avatar className="h-24 w-24">
            <AvatarImage src={watch('photoURL')} />
            <AvatarFallback><Camera /></AvatarFallback>
          </Avatar>
          <input type="file" onChange={handlePhoto} disabled={uploading} className="text-sm" />
        </div>

        {/* Campos de Dados */}
        <Input {...register("companyName")} placeholder="Nome da Empresa" />
        <Input {...register("cnpj")} placeholder="CNPJ" />

        <Button type="submit" className="w-full" disabled={loading || uploading}>
          {loading ? <Loader2 className="animate-spin" /> : "Salvar e Enviar para Aprovação"}
        </Button>
      </form>
    </div>
  );
}