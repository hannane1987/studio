
"use server";

import { z } from "zod";
import {
  getImageConversionOptions,
  type ImageConversionOptionsInput,
} from "@/ai/flows/image-conversion-options";
import { PlaceHolderImages } from "./placeholder-images";
import { initializeFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

export type ConversionResult = {
  fileName: string;
  originalFileName: string;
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
    originalFileName: file.name,
    size: file.size * (data.quality / 100) * (0.8 + Math.random() * 0.1), // Simulate size change based on quality
    thumbnailUrl: thumbnail,
    downloadUrl: "#", // In a real app, this would be a URL to the converted file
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
    const { firestore, auth } = initializeFirebase();
    
    // This is a server action, but we need to get the currently signed-in user.
    // In a real app with proper session management, you'd get the user ID from the session.
    // For this simulation, we'll proceed as if we have a user, but this may not work without a signed-in user.
    const user = auth.currentUser;
    if (!user) {
        // Silently fail if no user. In a real app, you might want to handle this differently
        // e.g., by prompting sign-in or using anonymous auth.
        console.log("No authenticated user found to log event.");
        return;
    }

    const eventData = {
      ...data,
      userId: user.uid,
      timestamp: serverTimestamp(),
      conversionSuccess: true,
      errorMessage: null,
    };

    const collectionRef = collection(firestore, `users/${user.uid}/conversionEvents`);
    addDocumentNonBlocking(collectionRef, eventData);

  } catch (error) {
    console.error("Failed to log conversion event:", error);
    // We don't return an error to the client to avoid interrupting the user flow.
  }
}
