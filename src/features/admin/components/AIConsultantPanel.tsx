/**
 * CAMINHO: src/features/admin/components/AIConsultantPanel.tsx
 * FINALIDADE: Interface visual para exibir insights da AI.
 */

'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, ArrowUpRight, BrainCircuit, Loader2 } from "lucide-react";
import { AIConsultantService } from "../services/ai-consultant.service";

export function AIConsultantPanel() {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<any>(null);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const result = await AIConsultantService.analyzeMetrics();
      setInsight(result);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-5 w-5 text-blue-600" />
          <CardTitle className="text-blue-900 font-bold">Consultoria NexoAI</CardTitle>
        </div>
        <Button 
          onClick={runAnalysis} 
          disabled={loading} 
          size="sm" 
          className="bg-blue-600 hover:bg-blue-700"
        >
          {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Gerar Estratégia
        </Button>
      </CardHeader>
      <CardContent>
        {insight ? (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start gap-2 bg-white/60 p-3 rounded-lg border border-white">
              <ArrowUpRight className="h-4 w-4 text-emerald-600 mt-1" />
              <div>
                <p className="text-sm font-semibold text-slate-800">{insight.insight}</p>
                <p className="text-xs text-slate-600 mt-1">{insight.strategy}</p>
              </div>
            </div>
            <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">
              Impacto Estimado: {insight.impact}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">
            Clique no botão acima para analisar as métricas atuais e receber sugestões de ação.
          </p>
        )}
      </CardContent>
    </Card>
  );
}