
'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Card } from './ui/card';
import { Loader2 } from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'video' | 'banner';
  url: string;
  duration_seconds: number;
}

interface GeoMediaDisplayProps {
  mediaItem: MediaItem | null;
  onPlaybackComplete: () => void;
  isMuted: boolean;
  className?: string;
}

export default function GeoMediaDisplay({ mediaItem, onPlaybackComplete, isMuted, className }: GeoMediaDisplayProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (mediaItem && mediaItem.type === 'banner') {
      timer = setTimeout(() => {
        onPlaybackComplete();
      }, mediaItem.duration_seconds * 1000);
    }
    return () => clearTimeout(timer);
  }, [mediaItem, onPlaybackComplete]);

  useEffect(() => {
    if (videoRef.current) {
        videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  if (!mediaItem) {
    return (
      <Card className={cn("w-full h-full bg-gray-900 flex items-center justify-center text-gray-500 rounded-md", className)}>
         <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            <p className="text-muted-foreground">Carregando mídia...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className={cn("relative w-full h-full bg-black rounded-md overflow-hidden", className)}>
      {mediaItem.type === 'video' && (
        <video
          ref={videoRef}
          key={mediaItem.id}
          src={mediaItem.url}
          autoPlay
          controls={false}
          onEnded={onPlaybackComplete}
          className="w-full h-full object-cover"
        />
      )}
      {mediaItem.type === 'banner' && (
        <Image
          key={mediaItem.id}
          src={mediaItem.url}
          alt="Ad Banner"
          fill
          className="object-cover rounded-md"
        />
      )}
    </div>
  );
}
