'use server';

/**
 * @fileOverview Image conversion options flow that allows users to specify format, compression, and scaling options using natural language.
 *
 * - getImageConversionOptions - A function that handles the image conversion options process.
 * - ImageConversionOptionsInput - The input type for the getImageConversionOptions function.
 * - ImageConversionOptionsOutput - The return type for the getImageConversionOptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImageConversionOptionsInputSchema = z.object({
  imageFormat: z.string().describe('The desired image format (e.g., JPEG, PNG, GIF).'),
  compressionLevel: z.string().describe('The desired compression level (e.g., high, medium, low).'),
  scalingOptions: z.string().describe('The desired scaling options (e.g., resize to 50%, fit to width 800px).'),
  additionalInstructions: z.string().describe('Any additional instructions for image conversion.'),
});

export type ImageConversionOptionsInput = z.infer<typeof ImageConversionOptionsInputSchema>;

const ImageConversionOptionsOutputSchema = z.object({
  format: z.string().describe('The determined image format.'),
  compression: z.number().describe('The determined compression level (0-100).'),
  resize: z.object({
    width: z.number().optional().describe('The determined width for resizing.'),
    height: z.number().optional().describe('The determined height for resizing.'),
  }).optional().describe('The determined resizing options.'),
});

export type ImageConversionOptionsOutput = z.infer<typeof ImageConversionOptionsOutputSchema>;

export async function getImageConversionOptions(input: ImageConversionOptionsInput): Promise<ImageConversionOptionsOutput> {
  return imageConversionOptionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageConversionOptionsPrompt',
  input: {schema: ImageConversionOptionsInputSchema},
  output: {schema: ImageConversionOptionsOutputSchema},
  prompt: `You are an image conversion expert. The user will provide the desired image format, compression level, and scaling options, along with any additional instructions.

  Your task is to determine the optimal format, compression, and resizing parameters based on the user's input. Return the information in JSON format.

  Image format: {{{imageFormat}}}
  Compression level: {{{compressionLevel}}}
  Scaling options: {{{scalingOptions}}}
  Additional instructions: {{{additionalInstructions}}}

  Consider the following:
  - Image format should be a valid image format such as JPEG, PNG, or GIF.
  - Compression level should be a number between 0 and 100, where 0 is no compression and 100 is maximum compression.
  - Resizing can be specified as width and height in pixels. If only one dimension is provided, maintain aspect ratio.

  Output the format, compression, and resize. Do not output any additional text or explanation.
  `,
});

const imageConversionOptionsFlow = ai.defineFlow(
  {
    name: 'imageConversionOptionsFlow',
    inputSchema: ImageConversionOptionsInputSchema,
    outputSchema: ImageConversionOptionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
