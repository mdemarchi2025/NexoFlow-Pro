
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, CameraOff, Check, RefreshCw, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface FaceScanCaptureProps {
  onCapture: (dataUri: string) => void;
}

export default function FaceScanCapture({ onCapture }: FaceScanCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const enableCamera = async () => {
        if (!hasCameraPermission) return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
             console.error('Error re-accessing camera:', error);
             setHasCameraPermission(false);
        }
    };
    enableCamera();

    // Cleanup function para desligar a câmera ao desmontar
    return () => {
        if(videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [hasCameraPermission]); // Re-executa quando a permissão muda

  // Efeito para pedir permissão inicial
  useEffect(() => {
      const getCameraPermission = async () => {
        try {
          // Apenas tenta obter o stream, o useEffect acima cuidará de atribuí-lo
          await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Acesso à Câmera Negado',
            description: 'Por favor, habilite a permissão da câmera nas configurações do seu navegador para continuar.',
          });
        }
      };

      if (hasCameraPermission === null) {
        getCameraPermission();
      }
  }, [hasCameraPermission, toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        // Comprime a imagem para JPEG com qualidade 80% para reduzir o tamanho
        const dataUri = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(dataUri);
        onCapture(dataUri); // Envia o URI para o formulário pai
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    onCapture(''); // Limpa o valor no formulário pai
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Confirmação Facial</CardTitle>
        <CardDescription>
          Capture uma foto do seu rosto para verificação de identidade. Posicione-se em um local bem iluminado e olhe diretamente para a câmera.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-video w-full max-w-lg mx-auto bg-muted rounded-lg overflow-hidden border">
          {hasCameraPermission === null && (
             <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          )}

          <video ref={videoRef} className={`w-full h-full object-cover ${capturedImage ? 'hidden' : 'block'}`} autoPlay playsInline muted />
          
          <canvas ref={canvasRef} className="hidden" />

          {capturedImage && (
             <img src={capturedImage} alt="Foto Capturada" className="w-full h-full object-cover" />
          )}

          {!hasCameraPermission && hasCameraPermission !== null && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-black/70">
                <CameraOff className="h-10 w-10 text-destructive mb-2" />
                <p className="text-white font-semibold">Câmera não disponível</p>
                <p className="text-sm text-muted-foreground">Verifique as permissões no seu navegador.</p>
            </div>
          )}
        </div>

        {hasCameraPermission === false && (
             <Alert variant="destructive">
                <CameraOff className="h-4 w-4" />
                <AlertTitle>Acesso à Câmera Requerido</AlertTitle>
                <AlertDescription>
                    Você precisa permitir o acesso à câmera para completar esta etapa. Verifique as configurações de permissão do seu navegador e atualize a página.
                </AlertDescription>
            </Alert>
        )}

        <div className="flex justify-center gap-4">
          {!capturedImage ? (
            <Button type="button" onClick={handleCapture} disabled={!hasCameraPermission}>
              <Camera className="mr-2 h-4 w-4" /> Capturar Foto
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={handleRetake}>
                <RefreshCw className="mr-2 h-4 w-4" /> Nova Foto
              </Button>
               <div className="flex items-center gap-2 text-green-600 font-semibold">
                  <Check className="h-5 w-5" />
                  <span>Foto Salva!</span>
               </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
