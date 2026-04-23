'use client';

import UploadMediaClient from './UploadMediaClient';

export default function UploadMediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Upload de Mídia</h1>
        <p className="text-muted-foreground">Envie imagens e vídeos para sua campanha</p>
      </div>
      <UploadMediaClient />
    </div>
  );
}