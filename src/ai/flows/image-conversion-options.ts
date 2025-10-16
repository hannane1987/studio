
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
      Your task is to extract the desired output format, resize dimensions, and quality settings.
      
      - 'format' should be one of: jpeg, png, gif, webp, avif.
      - 'resize' should contain a width and/or a height in pixels.
      - 'quality' should be a number from 0 to 100. Interpret phrases like "high quality" as 90, "medium quality" as 75, and "low quality" or "small file" as 50.

      IMPORTANT: Do not invent values. If the user mentions a target file size (e.g., "make it 50kb"), extract it for the 'targetFileSize' field, but do not map it to a quality number.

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

    