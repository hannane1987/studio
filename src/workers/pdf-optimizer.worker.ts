
/// <reference lib="webworker" />
import { jsPDF } from "jspdf";

declare const self: DedicatedWorkerGlobalScope;

type WorkerFile = {
    file: File;
    objectUrl: string;
};

// This function now lives inside the worker
async function performImageToPdfConversion(files: WorkerFile[], quality: number): Promise<Blob> {
    const doc = new jsPDF();
    const jpegQuality = quality / 100;
    
    for (let i = 0; i < files.length; i++) {
        const fileInfo = files[i];
        if (i > 0) {
            doc.addPage();
        }
        
        // Use the file object directly to create an ImageBitmap
        const img = await createImageBitmap(fileInfo.file);

        const canvas = new OffscreenCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get OffscreenCanvas context');
        ctx.drawImage(img, 0, 0);

        // We can use a direct blob conversion which is more efficient
        const jpegBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality: jpegQuality });
        
        // Convert blob to data URL for jsPDF
        const jpegDataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(jpegBlob);
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageAspectRatio = pageWidth / pageHeight;
        const imageAspectRatio = img.width / img.height;

        let imgWidth, imgHeight;

        if (imageAspectRatio > pageAspectRatio) {
            imgWidth = pageWidth;
            imgHeight = pageWidth / imageAspectRatio;
        } else {
            imgHeight = pageHeight;
            imgWidth = pageHeight * imageAspectRatio;
        }
        
        const x = (pageWidth - imgWidth) / 2;
        const y = (pageHeight - imgHeight) / 2;

        doc.addImage(jpegDataUrl, 'JPEG', x, y, imgWidth, imgHeight, undefined, 'FAST');
        
        img.close();
    }
    
    return doc.output('blob');
}

self.onmessage = async (event: MessageEvent<{ files: WorkerFile[], quality: number }>) => {
    const { files, quality } = event.data;
    try {
        const blob = await performImageToPdfConversion(files, quality);
        self.postMessage({ type: 'RESULT', payload: { blob } });
    } catch (error: any) {
        self.postMessage({ type: 'ERROR', payload: { error: error.message } });
    }
};
