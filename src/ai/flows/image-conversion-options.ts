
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
      Your task is to extract the desired output format and resize dimensions.
      
      - 'format' should be one of: jpeg, png, gif, webp, avif.
      - 'resize' should contain a width and/or a height in pixels.

      IMPORTANT: Do not invent values. You should IGNORE any instructions related to compression, quality, or file size (e.g., "compress the image", "make it 50kb", "quality 80"). Your role is only to extract format and resize options. If the user mentions a target file size, extract it for the 'targetFileSize' field.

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

    