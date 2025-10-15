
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
      - 'compression' should be a number between 0 and 100, representing a quality percentage.
      - 'resize' should contain a width and/or a height in pixels.
      - 'targetFileSize' should be extracted if the user specifies a desired file size (e.g., "15kb", "1MB"). This is for informational purposes only. You should NOT try to calculate a compression value from this.

      IMPORTANT: Do not invent values. If a user asks for a target file size, extract it to 'targetFileSize' but DO NOT map it to a 'compression' value. If they just say "compress the image", you can use a default compression value of 75.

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
