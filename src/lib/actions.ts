
'use server';

import { z } from "zod";
import {
  getImageConversionOptions,
} from "@/ai/flows/image-conversion-options";

export async function generateOptionsFromNaturalLanguage(
  data: { additionalInstructions: string }
) {
  try {
    const result = await getImageConversionOptions(data);
    return { success: true, data: result };
  } catch (error) {
    console.error("AI option generation failed:", error);
    return { success: false, error: "Failed to generate options from AI." };
  }
}
