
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
import heicConvert from 'heic-convert';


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

// Helper to convert a dataURL to a File object
async function dataUrlToFile(dataUrl: string, fileName: string): Promise<File> {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], fileName, { type: blob.type });
}


// Main conversion function
async function performConversion(
    file: File,
    outputFormat: string,
    quality: number
  ): Promise<Blob> {
    
    // Handle HEIC conversion separately
    if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
      const formatMap = {
        jpeg: 'JPEG',
        png: 'PNG',
        webp: 'WEBP',
        gif: 'GIF'
      } as const;

      const targetFormat = formatMap[outputFormat as keyof typeof formatMap] || 'JPEG';
      
      const buffer = await file.arrayBuffer();
      const resultBuffer = await heicConvert({
        buffer: Buffer.from(buffer),
        format: targetFormat,
        quality: quality / 100
      });

      const mimeType = `image/${outputFormat}`;
      return new Blob([resultBuffer], { type: mimeType });
    }
    
    // Use Canvas API for standard formats
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Could not get canvas context'));
            
            // For PNGs with transparency, we need to make sure the background is not black
            if (file.type === 'image/png' && outputFormat !== 'png') {
              ctx.fillStyle = '#fff'; // Set background to white
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            ctx.drawImage(img, 0, 0);
            
            const mimeType = `image/${outputFormat}`;
            const qualityArgument = quality / 100;
  
            canvas.toBlob(
              (blob) => {
                if (!blob) return reject(new Error('Canvas toBlob returned null'));
                resolve(blob);
              },
              mimeType,
              qualityArgument
            );
          };
          img.onerror = (err) => reject(err);
          img.src = event.target?.result as string;
        };
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
    });
}


export async function convertImagesAction(
  data: z.infer<typeof conversionFormSchema>
): Promise<{ success: boolean; data?: ConversionResult[]; error?: string }> {
  const validation = conversionFormSchema.safeParse(data);

  if (!validation.success) {
    return { success: false, error: "Invalid form data." };
  }

  const { files, imageFormat, quality } = validation.data;

  try {
    const conversionPromises = files.map(async (fileInfo) => {
      const file = await dataUrlToFile(fileInfo.dataUrl, fileInfo.name);
      
      const convertedBlob = await performConversion(file, imageFormat, quality[0]);
      
      const originalFileName = file.name.split('.').slice(0, -1).join('.');
      const newFileName = `${originalFileName}.${imageFormat.toLowerCase()}`;

      return {
        fileName: newFileName,
        originalFileName: file.name,
        size: convertedBlob.size,
        thumbnailUrl: URL.createObjectURL(convertedBlob),
        downloadUrl: URL.createObjectURL(convertedBlob),
      };
    });

    const results = await Promise.all(conversionPromises);
    
    return { success: true, data: results };

  } catch (error: any) {
    console.error("Conversion failed:", error);
    return { success: false, error: error.message || "An unexpected conversion error occurred." };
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
