import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider"; // Shadcn Slider
import { MapPin, Bell, Globe } from "lucide-react";

export default function NoticeForm() {
  const [scope, setScope] = useState<'regional' | 'geofenced'>('regional');
  const [radius, setRadius] = useState([1]); // km

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Bell className="w-5 h-5" /> Novo Aviso de Utilidade Pública
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Informações Básicas */}
        <div className="grid gap-4">
          <Input placeholder="Título do Aviso (ex: Vacinação contra Gripe)" />
          <textarea 
            className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Descrição detalhada para o cidadão..."
          />
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="saude">Saúde</SelectItem>
              <SelectItem value="transito">Trânsito</SelectItem>
              <SelectItem value="seguranca">Segurança</SelectItem>
              <SelectItem value="eventos">Eventos Locais</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Lógica de Localização Híbrida */}
        <div className="p-4 border rounded-lg bg-slate-50 space-y-4">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Globe className="w-4 h-4" /> Alcance do Aviso
          </h3>
          
          <div className="flex gap-2">
            <Button 
              variant={scope === 'regional' ? 'default' : 'outline'}
              onClick={() => setScope('regional')}
              className="flex-1"
            >
              Cidade/Bairro
            </Button>
            <Button 
              variant={scope === 'geofenced' ? 'default' : 'outline'}
              onClick={() => setScope('geofenced')}
              className="flex-1"
            >
              Raio GPS (Geofence)
            </Button>
          </div>

          {scope === 'regional' ? (
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Cidade (ex: Jacareí)" />
              <Input placeholder="Bairro (ex: Centro)" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input placeholder="Latitude" type="number" />
                <Input placeholder="Longitude" type="number" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Raio de Impacto: {radius}km</span>
                </div>
                <Slider 
                  value={radius} 
                  onValueChange={setRadius} 
                  max={20} 
                  step={0.5} 
                />
              </div>
            </div>
          )}
        </div>

        <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold">
          PUBLICAR NO NEXOFLOW MOBILE
        </Button>
      </CardContent>
    </Card>
  );
}