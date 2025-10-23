
/// <reference lib="webworker" />
import { readPsd, ColorMode } from 'ag-psd';
import { jsPDF } from "jspdf";
import * as pdfjsLib from 'pdfjs-dist';
import heicConvert from 'heic-convert';

import { 
    type ConversionResult, 
    type FileWithInstructions,
    type ConversionFormValues,
    type ImageConversionOptionsOutput
} from '@/lib/types';

// This is a workaround for the 'self' is not defined error in web workers
declare const self: DedicatedWorkerGlobalScope;

// Setup for pdf.js worker - it needs to know where to get its own worker file.
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export type WorkerPayload = ConversionFormValues;

export type WorkerMessage = {
    type: 'CONVERT' | 'PROGRESS' | 'RESULT' | 'DONE' | 'ERROR' | 'ESTIMATE';
    payload: WorkerPayload | ConversionResult | string | { totalSize: number } | { blob: Blob };
};

// --- Conversion Functions ---

async function performImageToPdfConversion(files: FileWithInstructions[], quality: number = 100): Promise<Blob> {
    const doc = new jsPDF();
    const jpegQuality = quality / 100;
    
    for (let i = 0; i < files.length; i++) {
        const fileInfo = files[i];
        if (i > 0) {
            doc.addPage();
        }
        
        const img = await createImageBitmap(fileInfo.file);

        const canvas = new OffscreenCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get OffscreenCanvas context');
        ctx.drawImage(img, 0, 0);

        const jpegDataUrl = await canvasToDataUrl(canvas, 'image/jpeg', jpegQuality);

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
        
        img.close(); // Close the ImageBitmap to free memory
    }
    
    return doc.output('blob');
}

async function performPdfToPdfConversion(file: File, quality: number): Promise<Blob> {
    const doc = new jsPDF();
    const jpegQuality = quality / 100;

    const typedArray = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjsLib.getDocument(typedArray).promise;

    for (let i = 1; i <= pdf.numPages; i++) {
        self.postMessage({ type: 'PROGRESS', payload: `Compressing Page ${i} of ${pdf.numPages}...` });
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 }); // Use a reasonable scale
        const canvas = new OffscreenCanvas(viewport.width, viewport.height);
        const context = canvas.getContext('2d');
        if (!context) throw new Error("Could not get OffscreenCanvas context");

        await page.render({ canvasContext: context, viewport }).promise;

        const jpegDataUrl = await canvasToDataUrl(canvas, 'image/jpeg', jpegQuality);

        if (i > 1) doc.addPage();

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        
        doc.addImage(jpegDataUrl, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
    }

    return doc.output('blob');
}


async function canvasToDataUrl(canvas: OffscreenCanvas, mimeType: string, quality?: number): Promise<string> {
    const blob = await canvas.convertToBlob({ type: mimeType, quality });
    return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function performPdfConversion(
  file: File,
  outputFormat: string,
  quality: number
): Promise<ConversionResult[]> {
    const results: ConversionResult[] = [];
    const typedArray = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjsLib.getDocument(typedArray).promise;
    
    for (let i = 1; i <= pdf.numPages; i++) {
        self.postMessage({ type: 'PROGRESS', payload: `Converting Page ${i} of ${pdf.numPages}...` });
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = new OffscreenCanvas(viewport.width, viewport.height);
        const context = canvas.getContext('2d');
        if (!context) throw new Error("Could not get OffscreenCanvas context");

        await page.render({ canvasContext: context, viewport: viewport }).promise;
        
        const mimeType = `image/${outputFormat}`;
        const qualityArgument = ['png', 'gif'].includes(outputFormat) ? undefined : quality / 100;
        
        const blob = await canvas.convertToBlob({ type: mimeType, quality: qualityArgument });

        const originalFileName = file.name.replace(/\.pdf$/i, '');
        const newFileName = `${originalFileName}-page-${i}.${outputFormat.toLowerCase()}`;
        
        const result: ConversionResult = {
            fileName: newFileName,
            sourceType: 'pdf',
            originalPage: i,
            totalPages: pdf.numPages,
            convertedSize: blob.size,
            convertedUrl: '', // Will be replaced by main thread
            outputFormat: outputFormat.toUpperCase(),
        };
        // Post partial result with the blob
        self.postMessage({ type: 'RESULT', payload: { ...result, blob } });
    }
    return results;
}

async function performPsdConversion(file: File): Promise<OffscreenCanvas> {
  const buffer = await file.arrayBuffer();
  const psdFile = readPsd(new Uint8Array(buffer));

  if (!psdFile.canvas) {
    if (psdFile.bitsPerChannel === 16) {
      throw new Error("16-bit PSDs are not supported. Please save as 8-bit.");
    }
    if (psdFile.colorMode === ColorMode.CMYK) {
      throw new Error("CMYK PSDs are not supported. Please convert to RGB mode.");
    }
    throw new Error("Failed to read PSD file. It may be an unsupported format.");
  }
  
  // Convert the regular canvas to an OffscreenCanvas
  const offscreenCanvas = new OffscreenCanvas(psdFile.canvas.width, psdFile.canvas.height);
  const ctx = offscreenCanvas.getContext('2d');
  if (!ctx) throw new Error("Failed to get OffscreenCanvas context");
  ctx.drawImage(psdFile.canvas, 0, 0);

  return offscreenCanvas;
}

async function performDxfConversion(
  svgData: string,
  outputFormat: 'svg' | 'png',
  quality: number,
  resize?: { width?: number; height?: number }
): Promise<Blob> {
  if (outputFormat === 'svg') {
    return new Blob([svgData], { type: 'image/svg+xml' });
  }

  // To convert SVG to PNG, we need to create an ImageBitmap from the SVG blob
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml' });
  const img = await createImageBitmap(svgBlob);

  let newWidth = img.width;
  let newHeight = img.height;

  if (resize && (resize.width || resize.height)) {
    if (resize.width && resize.height) {
      newWidth = resize.width;
      newHeight = resize.height;
    } else if (resize.width) {
      newWidth = resize.width;
      newHeight = img.height * (resize.width / img.width);
    } else { // resize.height
      newHeight = resize.height!;
      newWidth = img.width * (resize.height! / img.height);
    }
  }
  
  const canvas = new OffscreenCanvas(newWidth, newHeight);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    img.close();
    throw new Error('Could not get OffscreenCanvas context');
  }
  
  ctx.drawImage(img, 0, 0, newWidth, newHeight);
  img.close();

  const qualityArgument = quality / 100;
  const blob = await canvas.convertToBlob({ type: 'image/png', quality: qualityArgument });
  if (!blob) throw new Error('Canvas toBlob returned null for DXF conversion.');
  return blob;
}


async function performConversion(
    source: File | OffscreenCanvas,
    outputFormat: string,
    quality: number,
    resize?: { width?: number; height?: number }
  ): Promise<Blob> {

    if (source instanceof File && (source.type === 'image/heic' || source.name.toLowerCase().endsWith('.heic'))) {
        const formatMap = { jpeg: 'JPEG', png: 'PNG', webp: 'WEBP', gif: 'GIF', avif: 'AVIF' } as const;
        const targetFormat = formatMap[outputFormat as keyof typeof formatMap] || 'JPEG';
        const buffer = await source.arrayBuffer();
        const resultBuffer = await heicConvert({ buffer: Buffer.from(buffer), format: targetFormat, quality: quality / 100 });
        const blob = new Blob([new Uint8Array(resultBuffer)], { type: `image/${outputFormat}` });
        
        if (!resize || (!resize.width && !resize.height)) return blob;
        
        const img = await createImageBitmap(blob);
        const newWidth = resize.width || (img.width * (resize.height! / img.height));
        const newHeight = resize.height || (img.height * (resize.width! / img.width));
        const canvas = new OffscreenCanvas(newWidth, newHeight);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        const finalBlob = await canvas.convertToBlob({ type: `image/${outputFormat}`, quality: quality / 100 });
        img.close();
        if (!finalBlob) throw new Error('Canvas toBlob returned null');
        return finalBlob;
    }
    
    const imageSource = source instanceof File ? await createImageBitmap(source) : source;
    
    let newWidth = imageSource.width;
    let newHeight = imageSource.height;

    if (resize && (resize.width || resize.height)) {
        if (resize.width && resize.height) {
            newWidth = resize.width;
            newHeight = resize.height;
        } else if (resize.width) {
            newWidth = resize.width;
            newHeight = imageSource.height * (resize.width / imageSource.width);
        } else {
            newHeight = resize.height!;
            newWidth = imageSource.width * (resize.height! / imageSource.width);
        }
    }
    
    const canvas = new OffscreenCanvas(newWidth, newHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get OffscreenCanvas context');
    ctx.drawImage(imageSource, 0, 0, newWidth, newHeight);
    if (source instanceof File) {
        imageSource.close();
    }


    const mimeType = `image/${outputFormat}`;
    const qualityArgument = ['png', 'gif'].includes(outputFormat) ? undefined : quality / 100;

    const blob = await canvas.convertToBlob({ type: mimeType, quality: qualityArgument });
    if (!blob) throw new Error('Canvas toBlob returned null');
    return blob;
}


// --- Worker Event Listener ---

self.onmessage = async (event: MessageEvent<{ type: string; payload: WorkerPayload }>) => {
    const { type, payload } = event.data;

    if (type === 'ESTIMATE') {
        try {
            const { files, imageFormat, quality } = payload;
            const qualityValue = Array.isArray(quality) ? quality[0] : quality;
            const sizePromises = files.map(async (fileInfo) => {
                const blob = await performConversion(fileInfo.file, imageFormat, qualityValue);
                return blob.size;
            });
            const sizes = await Promise.all(sizePromises);
            const totalSize = sizes.reduce((acc, size) => acc + size, 0);
            self.postMessage({ type: 'ESTIMATE', payload: { totalSize } });
        } catch (error: any) {
             // Estimation is best-effort, so don't throw a fatal error.
            console.error("Worker estimation failed:", error);
            self.postMessage({ type: 'ESTIMATE', payload: { totalSize: null } });
        }
        return;
    }


    if (type === 'CONVERT') {
        try {
            const data = payload;

            if (data.imageFormat === 'pdf') {
                const pdfFiles = data.files.filter(f => f.type === 'application/pdf');
                const imageFiles = data.files.filter(f => f.type.startsWith('image/') && !f.type.includes('dxf'));

                if (pdfFiles.length > 0 && imageFiles.length === 0) {
                    // PDF to PDF compression
                    for (const fileInfo of pdfFiles) {
                         self.postMessage({ type: 'PROGRESS', payload: `Compressing ${fileInfo.name}...` });
                         const pdfBlob = await performPdfToPdfConversion(fileInfo.file, data.quality[0]);
                         const result: ConversionResult = {
                            fileName: `compressed-${fileInfo.name}`,
                            sourceType: 'pdf',
                            originalSize: fileInfo.size,
                            convertedSize: pdfBlob.size,
                            convertedUrl: '', // Filled by main thread
                            outputFormat: 'PDF',
                            sourceImages: [] // Not applicable here
                        };
                        self.postMessage({ type: 'RESULT', payload: { ...result, blob: pdfBlob } });
                    }
                } else if (imageFiles.length > 0) {
                    // Image to PDF conversion
                    self.postMessage({ type: 'PROGRESS', payload: 'Generating PDF...' });
                    const pdfBlob = await performImageToPdfConversion(imageFiles, data.quality[0]);
                    const result: ConversionResult = {
                        fileName: 'converted-images.pdf',
                        sourceType: 'image',
                        convertedSize: pdfBlob.size,
                        convertedUrl: '', // Filled by main thread
                        outputFormat: 'PDF',
                        sourceImages: imageFiles
                    };
                    self.postMessage({ type: 'RESULT', payload: { ...result, blob: pdfBlob } });
                } else {
                     throw new Error("Invalid file combination for PDF output.");
                }

            } else {
                for (const fileInfo of data.files) {
                    const file = fileInfo.file;
                    const globalOutputFormat = data.imageFormat;
                    
                    self.postMessage({ type: 'PROGRESS', payload: `Processing ${file.name}...` });
                    
                    let sourceType: 'image' | 'pdf' | 'psd' | 'dxf' = 'image';

                    if (file.type === 'application/pdf') {
                        if (globalOutputFormat === 'pdf' || globalOutputFormat === 'svg') {
                            console.warn(`Skipping PDF to ${globalOutputFormat} conversion.`);
                            continue;
                        }
                        await performPdfConversion(file, globalOutputFormat, data.quality[0]);
                        continue;
                    }

                    let sourceForConversion: File | OffscreenCanvas = file;
                    if (['application/photoshop', 'image/vnd.adobe.photoshop'].includes(file.type)) {
                        self.postMessage({ type: 'PROGRESS', payload: `Parsing ${file.name}...` });
                        sourceForConversion = await performPsdConversion(file);
                        sourceType = 'psd';
                    }

                    if (file.type === 'image/vnd.dxf') {
                        sourceType = 'dxf';
                    }

                    let instructionToUse = fileInfo.individualInstructions;
                    if (data.globalInstructions) {
                      if (data.overrideIndividual) {
                        instructionToUse = data.globalInstructions;
                      } else {
                        instructionToUse = instructionToUse || data.globalInstructions;
                      }
                    }

                    let finalOptions: ImageConversionOptionsOutput | null = null;
                    if (instructionToUse && instructionToUse.trim().length > 2) {
                        // AI processing happens on the main thread via server action
                        // We assume it's been pre-fetched if needed, or handle it differently.
                        // For simplicity in the worker, we'll assume options are passed in if used.
                        // This part needs main-thread orchestration.
                    }

                    const resizeOptions = finalOptions?.resize;
                    
                    if (file.type === 'image/vnd.dxf') {
                        const outputFormatForDxf = finalOptions?.format === 'png' ? 'png' : globalOutputFormat as 'svg' | 'png';
                        if (outputFormatForDxf !== 'svg' && outputFormatForDxf !== 'png') {
                            continue;
                        }
                        const quality = data.quality[0];
                        const svgData = fileInfo.svgPreview;
                        if (!svgData) throw new Error("SVG preview for DXF not found.");
                        const convertedBlob = await performDxfConversion(svgData, outputFormatForDxf, quality, resizeOptions);
                        const originalFileName = file.name.split('.').slice(0, -1).join('.');
                        const newFileName = `${originalFileName}.${outputFormatForDxf}`;
                        
                        const result: ConversionResult = {
                            fileName: newFileName,
                            sourceType,
                            originalSize: file.size,
                            convertedSize: convertedBlob.size,
                            convertedUrl: '',
                            outputFormat: outputFormatForDxf.toUpperCase(),
                        };
                        self.postMessage({ type: 'RESULT', payload: { ...result, blob: convertedBlob } });
                        continue;
                    }

                    if (globalOutputFormat === 'svg') {
                        continue;
                    }

                    self.postMessage({ type: 'PROGRESS', payload: `Converting ${file.name}...` });

                    const outputFormat = finalOptions?.format || globalOutputFormat;
                    const quality = finalOptions?.quality ?? data.quality[0];
                    const convertedBlob = await performConversion(sourceForConversion, outputFormat, quality, resizeOptions);
                    
                    const originalFileName = file.name.split('.').slice(0, -1).join('.');
                    const newFileName = `${originalFileName}.${outputFormat.toLowerCase()}`;
                    
                    const result: ConversionResult = {
                        fileName: newFileName,
                        sourceType,
                        originalSize: file.size,
                        convertedSize: convertedBlob.size,
                        convertedUrl: '',
                        outputFormat: outputFormat.toUpperCase(),
                    };
                    self.postMessage({ type: 'RESULT', payload: { ...result, blob: convertedBlob } });
                }
            }

            self.postMessage({ type: 'DONE' });
        } catch (error: any) {
            console.error('Worker conversion failed:', error);
            self.postMessage({ type: 'ERROR', payload: error.message });
        }
    }
};
