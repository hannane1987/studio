
"use server";

import { z } from "zod";
import {
  getImageConversionOptions,
  type ImageConversionOptionsInput,
} from "@/ai/flows/image-conversion-options";
import { PlaceHolderImages } from "./placeholder-images";

export type ConversionResult = {
  fileName: string;
  size: number;
  thumbnailUrl: string;
  downloadUrl: string;
};

const naturalLanguageOptionsSchema = z.object({
  imageFormat: z.string(),
  additionalInstructions: z.string(),
});

const conversionFormSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
      })
    )
    .nonempty("Please upload at least one image."),
  imageFormat: z.string(),
  additionalInstructions: z.string(),
});

export async function generateOptionsFromNaturalLanguage(
  data: z.infer<typeof naturalLanguageOptionsSchema>
) {
  try {
    const options: ImageConversionOptionsInput = {
      imageFormat: data.imageFormat,
      compressionLevel: "auto",
      scalingOptions: "auto",
      additionalInstructions: data.additionalInstructions,
    };
    const result = await getImageConversionOptions(options);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: "Failed to generate options from AI." };
  }
}

export async function convertImagesAction(
  data: z.infer<typeof conversionFormSchema>
): Promise<{ success: boolean; data?: ConversionResult[]; error?: string }> {
  const validation = conversionFormSchema.safeParse(data);

  if (!validation.success) {
    return { success: false, error: "Invalid form data." };
  }

  // Simulate conversion process
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const thumbnail = PlaceHolderImages.find(p => p.id === 'converted-thumbnail')?.imageUrl ?? '/placeholder.png';

  const results: ConversionResult[] = validation.data.files.map((file) => ({
    fileName: `${file.name.split('.').slice(0, -1).join('.')}.${(data.imageFormat || 'jpeg').toLowerCase()}`,
    size: file.size * (0.8 + Math.random() * 0.1), // Simulate size change
    thumbnailUrl: thumbnail,
    downloadUrl: "#", // In a real app, this would be a URL to the converted file
  }));

  // Simulate a random failure
  if (Math.random() < 0.1) {
    return { success: false, error: "An unexpected conversion error occurred. Please try again." };
  }

  return { success: true, data: results };
}
