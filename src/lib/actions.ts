
"use server";

import { z } from "zod";
import {
  getImageConversionOptions,
} from "@/ai/flows/image-conversion-options";
import { initializeFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp, doc } from "firebase/firestore";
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
    const docPromise = addDocumentNonBlocking(collectionRef, presetWithTimestamp);
    // We can't easily return the ID from a non-blocking add, so we'll rely on the client to refetch or optimistically update.
    return { success: true };
  } catch (error) {
    console.error("Failed to save preset:", error);
    return { success: false, error: "Failed to save preset." };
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
    deleteDocumentNonBlocking(docRef);

    return { success: true };
  } catch (error) {
    console.error("Failed to delete preset:", error);
    return { success: false, error: "Failed to delete preset." };
  }
}
