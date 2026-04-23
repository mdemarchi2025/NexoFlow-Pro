import { genkit, type Genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

let ai: Genkit;

// Evita reinicializar em hot-reload/dev
const globalAny = global as any;

if (!globalAny.__nexopro_ai__) {
  globalAny.__nexopro_ai__ = genkit({
    plugins: [
      googleAI({
        apiVersion: 'v1beta', // ajuste se precisar
      }),
    ],
  });
}

ai = globalAny.__nexopro_ai__;

export { ai };