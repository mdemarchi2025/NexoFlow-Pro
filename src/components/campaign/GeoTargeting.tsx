'use client';
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Control } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel } from "../ui/form";

// Carrega o mapa dinamicamente apenas no lado do cliente
const InteractiveMap = dynamic(() => import('./InteractiveMap'), { ssr: false });

interface GeoTargetingProps {
  control: Control<any>;
}

export default function GeoTargeting({ control }: GeoTargetingProps) {
  const [targetingType, setTargetingType] = useState("raio");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  return (
    <div className="space-y-4">
      <Tabs defaultValue="raio" onValueChange={setTargetingType} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="raio">Raio Fixo</TabsTrigger>
          <TabsTrigger value="poligono">Polígono</TabsTrigger>
          <TabsTrigger value="area">Área Adm.</TabsTrigger>
        </TabsList>
        
        <TabsContent value="raio" className="mt-4 space-y-4">
            <FormField
              control={control}
              name="geoTargetingAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço Central</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Av. Paulista, 1578, São Paulo" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
             <FormField
              control={control}
              name="geoTargetingRadius"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Raio (em metros)</FormLabel>
                    <div className="flex items-center gap-4">
                      <FormControl>
                        <Slider
                            min={100}
                            max={5000}
                            step={50}
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                        />
                      </FormControl>
                      <span key={field.value} className="font-mono text-sm text-muted-foreground w-20 text-right">{field.value}m</span>
                    </div>
                </FormItem>
              )}
            />
        </TabsContent>
         <TabsContent value="poligono" className="mt-4">
            <p className="text-sm text-muted-foreground">Use a ferramenta de desenho no mapa para criar um polígono customizado.</p>
        </TabsContent>
         <TabsContent value="area" className="mt-4">
             <p className="text-sm text-muted-foreground">Selecione uma ou mais áreas administrativas (bairros, cidades) no mapa.</p>
        </TabsContent>
      </Tabs>
      <div className="aspect-video h-[400px] w-full bg-muted rounded-lg overflow-hidden">
        {isClient && <InteractiveMap />}
      </div>
    </div>
  );
}
