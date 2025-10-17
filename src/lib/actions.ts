
"use server";

import { z } from "zod";
import {
  getImageConversionOptions,
} from "@/ai/flows/image-conversion-options";
import { initializeFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp, doc, addDoc } from "firebase/firestore";
import { headers } from 'next/headers';
import { conversionEventSchema, presetSchema } from "@/lib/types";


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

const bugReportPayloadSchema = z.object({
  category: z.string(),
  title: z.string().optional(),
  description: z.string().optional(),
  email: z.string().optional(),
  route: z.string(),
  deviceInfo: z.any(),
  appVersion: z.string(),
  useCase: z.string().optional(),
});

export async function saveBugReportAction(payload: z.infer<typeof bugReportPayloadSchema>) {
    try {
        const { firestore } = initializeFirebase();
        const userId = await getUserId(); // Can be null, that's okay

        const validatedData = bugReportPayloadSchema.parse(payload);

        const reportData = {
            ...validatedData,
            userId: userId,
            status: "Open",
            createdAt: serverTimestamp(),
        };

        const docRef = await addDoc(collection(firestore, "feedback"), reportData);
        
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Failed to save feedback:", error);
        return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred." };
    }
}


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

export async function logAnalyticsEventAction(
    data: { feature: string, details?: Record<string, any> }
  ) {
    try {
      const { firestore } = initializeFirebase();
      const userId = await getUserId();
  
      const eventData = {
        ...data,
        userId: userId, // Can be null for anonymous users
        timestamp: serverTimestamp(),
        route: headers().get('referer') || 'unknown',
      };
  
      // Use a different collection for general analytics
      const collectionRef = collection(firestore, `analyticsEvents`);
      addDocumentNonBlocking(collectionRef, eventData);
  
    } catch (error) {
      console.error("Failed to log analytics event:", error);
    }
  }

export async function savePresetAction(data: z.infer<typeof presetSchema>) {
  try {
    const { firestore } = initializeFirebase();
    const userId = await getUserId();
    if (!userId) {
      throw new Error("User must be authenticated to save presets.");
    }
    const validatedData = presetSchema.parse(data);
    const presetWithTimestamp = {
      ...validatedData,
      createdAt: serverTimestamp(),
    };
    const collectionRef = collection(firestore, `users/${userId}/presets`);
    // Not awaiting this is key for non-blocking UI
    addDocumentNonBlocking(collectionRef, presetWithTimestamp);
    return { success: true };
  } catch (error) {
    console.error("Failed to save preset:", error);
    // It's better to return a consistent error object shape
    return { success: false, error: error instanceof Error ? error.message : "Failed to save preset." };
  }
}


export async function deletePresetAction(presetId: string) {
  try {
    const { firestore } = initializeFirebase();
    const userId = await getUserId();
    if (!userId) {
      throw new Error("User must be authenticated to delete presets.");
    }
    if (!presetId) {
      throw new Error("Preset ID is required.");
    }

    const docRef = doc(firestore, `users/${userId}/presets`, presetId);
    // Not awaiting this is key
    deleteDocumentNonBlocking(docRef);

    return { success: true };
  } catch (error) {
    console.error("Failed to delete preset:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete preset." };
  }
}
