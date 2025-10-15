
"use server";

import { z } from "zod";
import {
  getImageConversionOptions,
} from "@/ai/flows/image-conversion-options";
import { initializeFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { headers } from 'next/headers';


export const ImageConversionOptionsInputSchema = z.object({
  additionalInstructions: z.string().describe('The desired conversion options expressed in natural language.'),
});
export type ImageConversionOptionsInput = z.infer<typeof ImageConversionOptionsInputSchema>;

export const ImageConversionOptionsOutputSchema = z.object({
  format: z.string().describe('The determined image format.'),
  compression: z.number().describe('The determined compression level (0-100).'),
  resize: z.object({
    width: z.number().optional().describe('The determined width for resizing.'),
    height: z.number().optional().describe('The determined height for resizing.'),
  }).optional().describe('The determined resizing options.'),
});
export type ImageConversionOptionsOutput = z.infer<typeof ImageConversionOptionsOutputSchema>;


export type ConversionResult = {
  fileName: string;
  originalFileName: string;
  size: number;
  thumbnailUrl: string;
  downloadUrl: string;
};

const conversionFormSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
        dataUrl: z.string(),
      })
    )
    .nonempty("Please upload at least one image."),
  imageFormat: z.string(),
  quality: z.number().min(0).max(100),
  additionalInstructions: z.string().optional(),
});

const conversionEventSchema = z.object({
  inputFormat: z.string(),
  outputFormat: z.string(),
  quality: z.number(),
  fileSizeInput: z.number(),
  fileSizeOutput: z.number(),
});

async function getUserId() {
  const _headers = headers();
  const token = _headers.get('x-authorization');
  if (token) {
    const { getAuth } = await import('firebase-admin/auth');
    const { getFirebaseAdminApp } = await import('@/firebase/admin');
    try {
      const app = getFirebaseAdminApp();
      const decodedToken = await getAuth(app).verifyIdToken(token);
      return decodedToken.uid;
    } catch(e) {
      return null;
    }
  }
  return null;
}

export async function generateOptionsFromNaturalLanguage(
  data: z.infer<typeof ImageConversionOptionsInputSchema>
) {
  try {
    const result = await getImageConversionOptions(data);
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

  const results: ConversionResult[] = validation.data.files.map((file) => ({
    fileName: `${file.name.split('.').slice(0, -1).join('.')}.${(data.imageFormat || 'jpeg').toLowerCase()}`,
    originalFileName: file.name,
    size: file.size * (data.quality / 100) * (0.8 + Math.random() * 0.1), // Simulate size change based on quality
    thumbnailUrl: file.dataUrl, // Use original data URL for preview
    downloadUrl: file.dataUrl, // In a real app, this would be a URL to the converted file blob
  }));

  // Simulate a random failure
  if (Math.random() < 0.1) {
    return { success: false, error: "An unexpected conversion error occurred. Please try again." };
  }

  return { success: true, data: results };
}

export async function logConversionEventAction(
  data: z.infer<typeof conversionEventSchema>
) {
  try {
    const { firestore } = initializeFirebase();
    const userId = await getUserId();
    
    if (!userId) {
        console.log("No authenticated user found to log event.");
        return;
    }

    const eventData = {
      ...data,
      userId: userId,
      timestamp: serverTimestamp(),
      conversionSuccess: true,
      errorMessage: null,
    };

    const collectionRef = collection(firestore, `users/${userId}/conversionEvents`);
    addDocumentNonBlocking(collectionRef, eventData);

  } catch (error) {
    console.error("Failed to log conversion event:", error);
  }
}
