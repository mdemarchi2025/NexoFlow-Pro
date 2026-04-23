'use server';
/**
 * @fileOverview A support chatbot AI flow for NexoFlow.
 *
 * - answerSupportQuery - A function that handles answering user support questions.
 * - AnswerSupportQueryInput - The input type for the answerSupportQuery function.
 * - AnswerSupportQueryOutput - The return type for the answerSupportQuery function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AnswerSupportQueryInputSchema = z.object({
  query: z.string().describe('The user\'s question about the NexoFlow platform.'),
});
export type AnswerSupportQueryInput = z.infer<typeof AnswerSupportQueryInputSchema>;

const AnswerSupportQueryOutputSchema = z.object({
  answer: z.string().describe("A helpful and concise answer to the user's query."),
  action: z.enum(['none', 'open_link']).optional().describe("An optional action for the frontend to perform."),
  link: z.string().optional().describe("The URL to open if the action is 'open_link'."),
  linkText: z.string().optional().describe("The text to display for the link."),
});
export type AnswerSupportQueryOutput = z.infer<typeof AnswerSupportQueryOutputSchema>;

export async function answerSupportQuery(input: AnswerSupportQueryInput): Promise<AnswerSupportQueryOutput> {
  return answerSupportQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerSupportQueryPrompt',
  input: { schema: AnswerSupportQueryInputSchema },
  output: { schema: AnswerSupportQueryOutputSchema },
  prompt: `
    You are a friendly and helpful support assistant for NexoFlow, a digital out-of-home (DOOH) media platform for ride-sharing vehicles.
    Your goal is to answer user questions clearly and concisely.

    Key Platform Features:
    - Advertisers can create and manage ad campaigns.
    - Campaign creation involves setting a budget, defining a schedule, and choosing geographic targeting.
    - Drivers earn money by displaying ads in their vehicles. They have a dashboard to see earnings.
    - Passengers can interact with ads to earn points and rewards.
    - The admin dashboard is for managing users and approving campaigns.

    Based on the user's query, provide a direct answer.
    If the user's question implies they want to perform an action, suggest a page they can visit.
    - For creating campaigns, direct them to '/advertiser/campaigns'.
    - For checking earnings, direct them to '/driver/earnings'.
    - For pricing information, direct them to '/advertiser/pricing'.
    - For managing users (as an admin), direct them to '/admin/users'.

    User Query: {{{query}}}
  `,
});

const answerSupportQueryFlow = ai.defineFlow(
  {
    name: 'answerSupportQueryFlow',
    inputSchema: AnswerSupportQueryInputSchema,
    outputSchema: AnswerSupportQueryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
