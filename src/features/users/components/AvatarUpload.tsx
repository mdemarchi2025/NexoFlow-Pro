/**
 * CAMINHO: src/features/users/components/AvatarUpload.tsx
 * FINALIDADE: Componente de UI que gerencia o estado de upload da foto.
 */

'use client';

import { useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { uploadUserFile } from "../services/storage.service";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";

interface AvatarUploadProps {
  userId: string;
  currentPhotoURL?: string;
  onUploadSuccess: (url: string) => void;
}

export function AvatarUpload({ userId, currentPhotoURL, onUploadSuccess }: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadUserFile(userId, file, 'avatars');
      onUploadSuccess(url);
      toast({ title: "Foto processada!", description: "Clique em salvar para confirmar." });
    } catch (err) {
      toast({ title: "Erro no upload", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <label htmlFor="avatar-input" className="relative cursor-pointer group">
        <Avatar className="h-24 w-24 border-2 border-primary/20">
          <AvatarImage src={currentPhotoURL} />
          <AvatarFallback><Camera className="h-8 w-8 text-muted-foreground" /></AvatarFallback>
        </Avatar>
        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {isUploading ? <Loader2 className="animate-spin text-white" /> : <span className="text-white text-[10px]">TROCAR</span>}
        </div>
      </label>
      <input id="avatar-input" type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={isUploading} />
    </div>
  );
}