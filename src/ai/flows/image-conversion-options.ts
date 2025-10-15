
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import {
  ImageConversionOptionsInputSchema,
  ImageConversionOptionsOutputSchema,
  type ImageConversionOptionsInput,
  type ImageConversionOptionsOutput,
} from '@/lib/types';

export async function getImageConversionOptions(
  input: ImageConversionOptionsInput
): Promise<ImageConversionOptionsOutput> {
  // Define the prompt for the AI model
  const prompt = ai.definePrompt(
    {
      name: 'imageConversionOptionsPrompt',
      input: {schema: ImageConversionOptionsInputSchema},
      output: {schema: ImageConversionOptionsOutputSchema},
      prompt: `You are an expert at interpreting image conversion instructions.
      A user will provide instructions in natural language.
      Your task is to extract the desired output format, compression/quality level, and resize dimensions.
      
      - 'format' should be one of: jpeg, png, gif, webp, avif.
      - 'compression' should be a number between 0 and 100.
      - 'resize' should contain a width and/or a height in pixels.

      Here are the user's instructions:
      "{{{additionalInstructions}}}"
      `,
    },
  );

  // Define the flow that uses the prompt
  const imageConversionOptionsFlow = ai.defineFlow(
    {
      name: 'imageConversionOptionsFlow',
      inputSchema: ImageConversionOptionsInputSchema,
      outputSchema: ImageConversionOptionsOutputSchema,
    },
    async (flowInput) => {
      const {output} = await prompt(flowInput);
      return output!;
    }
  );
  
  return imageConversionOptionsFlow(input);
}
