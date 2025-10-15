
"use server";

import { z } from "zod";
import {
  getImageConversionOptions,
} from "@/ai/flows/image-conversion-options";
import { initializeFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { headers } from 'next/headers';
import type { ConversionResult } from "@/lib/types";
import { conversionFormSchema, conversionEventSchema } from "@/lib/types";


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
