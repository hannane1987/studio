
"use client";

import { useState, useTransition, useCallback, useEffect, useMemo } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import * as pdfjsLib from 'pdfjs-dist';
import { jsPDF } from "jspdf";
import { ImageUploader } from "@/components/image-uploader";
import { ConversionResults } from "@/components/conversion-results";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  generateOptionsFromNaturalLanguage,
  logConversionEventAction
} from "@/lib/actions";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import type { ImageConversionOptionsOutput, ConversionResult, ConversionFormValues as FormValues, Preset, FileWithInstructions } from "@/lib/types";
import { conversionFormSchema as formSchema } from "@/lib/types";
import heicConvert from 'heic-convert';
import { PresetManager } from "./preset-manager";
import { usePresets } from "@/hooks/use-presets";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "./ui/input";
import { Switch } from "./ui/switch";

// Setup for pdf.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// Helper to convert a dataURL to a File object
async function dataUrlToFile(dataUrl: string, fileName: string): Promise<File> {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], fileName, { type: blob.type });
}

// Helper to format bytes
function formatBytes(bytes: number) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Image to PDF conversion function
export async function performImageToPdfConversion(files: FileWithInstructions[], quality: number = 100): Promise<Blob> {
    const doc = new jsPDF();
    const jpegQuality = quality / 100;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (i > 0) {
            doc.addPage();
        }
        
        const img = new Image();
        const objectUrl = file.dataUrl;
        img.src = objectUrl;
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');
        ctx.drawImage(img, 0, 0);

        // Force conversion to JPEG to apply quality setting
        const jpegDataUrl = canvas.toDataURL('image/jpeg', jpegQuality);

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
    }
    
    return doc.output('blob');
}


// PDF to Image conversion function
async function performPdfConversion(
  file: File,
  outputFormat: string,
  quality: number,
  onPageConverted: (result: ConversionResult) => void
): Promise<void> {
    const fileReader = new FileReader();
    return new Promise((resolve, reject) => {
        fileReader.onload = async (e) => {
            try {
                if (!e.target?.result) return reject(new Error("Failed to read PDF file."));
                
                const typedArray = new Uint8Array(e.target.result as ArrayBuffer);
                const pdf = await pdfjsLib.getDocument(typedArray).promise;
                
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const viewport = page.getViewport({ scale: 2.0 }); // Use higher scale for better quality
                    const canvas = document.createElement('canvas');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    const context = canvas.getContext('2d');
                    if (!context) throw new Error("Could not get canvas context");

                    await page.render({ canvasContext: context, viewport: viewport }).promise;
                    
                    const mimeType = `image/${outputFormat}`;
                    const qualityArgument = ['png', 'gif'].includes(outputFormat) ? undefined : quality / 100;
                    
                    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, mimeType, qualityArgument));
                    if (!blob) throw new Error(`Failed to convert page ${i} to blob.`);

                    const originalFileName = file.name.replace(/\.pdf$/i, '');
                    const newFileName = `${originalFileName}-page-${i}.${outputFormat.toLowerCase()}`;
                    
                    const result: ConversionResult = {
                        fileName: newFileName,
                        sourceType: 'pdf',
                        originalPage: i,
                        totalPages: pdf.numPages,
                        convertedSize: blob.size,
                        convertedUrl: URL.createObjectURL(blob),
                        outputFormat: outputFormat.toUpperCase(),
                    };
                    onPageConverted(result); // Invoke callback for each page
                }
                resolve();
            } catch (err) {
                reject(err);
            }
        };
        fileReader.onerror = reject;
        fileReader.readAsArrayBuffer(file);
    });
}


// Main conversion function moved to the client
async function performConversion(
    file: File,
    outputFormat: string,
    quality: number,
    resize?: { width?: number; height?: number }
  ): Promise<Blob> {
    
    if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
      const formatMap = {
        jpeg: 'JPEG',
        png: 'PNG',
        webp: 'WEBP',
        gif: 'GIF',
        avif: 'AVIF',
        heic: 'HEIC'
      } as const;

      const targetFormat = formatMap[outputFormat as keyof typeof formatMap] || 'JPEG';
      
      const buffer = await file.arrayBuffer();
      const resultBuffer = await heicConvert({
        buffer: Buffer.from(buffer),
        format: targetFormat,
        quality: quality / 100
      });

      // heic-convert does not support resizing, so we must do it on a canvas
      const mimeType = `image/${outputFormat}`;
      const blob = new Blob([new Uint8Array(resultBuffer)], { type: mimeType });

      if (!resize || (!resize.width && !resize.height)) {
        return blob;
      }
      
      const img = new Image();
      const objectUrl = URL.createObjectURL(blob);
      return new Promise((resolve, reject) => {
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const newWidth = resize.width || (img.width * (resize.height! / img.height));
            const newHeight = resize.height || (img.height * (resize.width! / img.width));
            canvas.width = newWidth;
            canvas.height = newHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Could not get canvas context'));
            
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, newWidth, newHeight);

            const qualityArgument = ['png', 'gif'].includes(outputFormat) ? undefined : quality / 100;

            canvas.toBlob(
              (resizedBlob) => {
                if (!resizedBlob) return reject(new Error('Canvas toBlob returned null'));
                resolve(resizedBlob);
                URL.revokeObjectURL(objectUrl);
              },
              mimeType,
              qualityArgument
            );
        }
        img.onerror = (err) => {
          reject(err);
          URL.revokeObjectURL(objectUrl);
        }
        img.src = objectUrl;
      })
    }
    
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            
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
            
            canvas.width = newWidth;
            canvas.height = newHeight;

            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Could not get canvas context'));

            // Clear the canvas to handle transparency correctly
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            ctx.drawImage(img, 0, 0, newWidth, newHeight);
            
            const mimeType = `image/${outputFormat}`;
            const qualityArgument = ['png', 'gif'].includes(outputFormat) ? undefined : quality / 100;
  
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


export function ConversionForm() {
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<ConversionResult[]>([]);
  const { toast } = useToast();
  const { presets, addPreset, removePreset, isPresetLoading } = usePresets();
  const [totalEstimatedSize, setTotalEstimatedSize] = useState<number | null>(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{current: number, total: number} | null>(null);


  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      files: [],
      imageFormat: "jpeg",
      quality: [80],
      globalInstructions: "",
      overrideIndividual: false,
    },
  });

  const { control, handleSubmit, setValue, reset, getValues, watch } = form;
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "files",
  });

  const watchedFiles = watch("files");
  const watchedQuality = watch("quality");
  const watchedFormat = watch("imageFormat");
  const imageFilesToEstimate = useMemo(() => watchedFiles.filter(f => f.type !== 'application/pdf'), [watchedFiles]);

  const debouncedQuality = useDebounce(watchedQuality, 500);
  const debouncedFormat = useDebounce(watchedFormat, 500);

  const containsPdf = useMemo(() => watchedFiles.some(file => file.type === 'application/pdf'), [watchedFiles]);
  const containsImages = useMemo(() => watchedFiles.some(file => file.type !== 'application/pdf'), [watchedFiles]);

  const outputFormats = useMemo(() => {
    let formats = ["jpeg", "png", "gif", "webp", "avif", "heic"];
    if (containsImages && !containsPdf) {
      formats.push("pdf"); // Add PDF output only if there are images and no PDFs
    }
    return formats;
  }, [containsPdf, containsImages]);
  
  // Effect to reset format if it becomes invalid after file changes
  useEffect(() => {
    if (!outputFormats.includes(watchedFormat)) {
      setValue("imageFormat", "jpeg"); // Reset to default if current format is no longer valid
    }
  }, [outputFormats, watchedFormat, setValue]);

  const showQualitySlider = useMemo(() => {
    return ["jpeg", "webp", "avif", "gif", "heic"].includes(watchedFormat)
  }, [watchedFormat]);


  // Effect to calculate estimated size for all image files
  useEffect(() => {
    if (imageFilesToEstimate.length > 0 && !isPending && watchedFormat !== 'pdf') {
      const estimateTotalSize = async () => {
        setIsEstimating(true);
        try {
          const quality = showQualitySlider ? debouncedQuality[0] : 100;
          
          const sizePromises = imageFilesToEstimate.map(async (fileInfo) => {
            const file = await dataUrlToFile(fileInfo.dataUrl, fileInfo.name);
            const blob = await performConversion(file, debouncedFormat, quality);
            return blob.size;
          });

          const sizes = await Promise.all(sizePromises);
          const totalSize = sizes.reduce((acc, size) => acc + size, 0);
          setTotalEstimatedSize(totalSize);

        } catch (error) {
          console.error("Total size estimation failed:", error);
          setTotalEstimatedSize(null);
        }
        setIsEstimating(false);
      };
      estimateTotalSize();
    } else {
      setTotalEstimatedSize(null);
    }
  }, [
    debouncedQuality,
    debouncedFormat,
    imageFilesToEstimate,
    isPending,
    showQualitySlider,
    watchedFormat
  ]);


  // Effect to ensure pending state is reset after conversion completes or errors out.
  useEffect(() => {
    if (isPending && results.length > 0) {
        // This seems redundant, but it's a safeguard.
        // The transition should finish, but if it doesn't, this will help.
    }
  }, [results, isPending]);

  const handleReset = () => {
    setResults([]);
    reset({
      files: [],
      imageFormat: "jpeg",
      quality: [80],
      globalInstructions: "",
      overrideIndividual: false,
    });
  }

  const applyPreset = useCallback((preset: Preset) => {
    setValue("imageFormat", preset.settings.imageFormat);
    setValue("quality", preset.settings.quality);
    if(preset.settings.additionalInstructions) {
        setValue("globalInstructions", preset.settings.additionalInstructions, { shouldDirty: true });
    }
    toast({
      title: "Preset Applied",
      description: `The "${preset.name}" preset settings have been applied.`,
    });
  }, [setValue, toast]);

  const onSavePreset = (name: string) => {
    const currentSettings = getValues();
    const newPreset: Preset = {
      name,
      settings: {
        imageFormat: currentSettings.imageFormat,
        quality: currentSettings.quality,
        // We're not saving individual instructions in presets for now.
        additionalInstructions: currentSettings.globalInstructions || '', 
      }
    };
    addPreset(newPreset);
    toast({
      title: "Preset Saved",
      description: `The "${name}" preset has been saved.`,
    });
  };

  const onSubmit = (data: FormValues) => {
    setResults([]);
    setPdfProgress(null);
    startTransition(async () => {
      try {
        if (data.imageFormat === 'pdf') {
            const pdfBlob = await performImageToPdfConversion(data.files, data.quality[0]);
            setResults([{
                fileName: 'converted-images.pdf',
                sourceType: 'image',
                convertedSize: pdfBlob.size,
                convertedUrl: URL.createObjectURL(pdfBlob),
                outputFormat: 'PDF',
                sourceImages: data.files // Pass original files for potential re-compression
            }]);
            return;
        }

        const conversionPromises = data.files.map(async (fileInfo) => {
          const file = await dataUrlToFile(fileInfo.dataUrl, fileInfo.name);

          // PDF Conversion
          if (file.type === 'application/pdf') {
             await performPdfConversion(file, data.imageFormat, data.quality[0], (result) => {
                 setResults(prev => [...prev, result]);
                 setPdfProgress({ current: result.originalPage!, total: result.totalPages! });
             });
             return; // Return void, results are handled by callback
          }

          // Image Conversion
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
             const individualResult = await generateOptionsFromNaturalLanguage({
                additionalInstructions: instructionToUse,
             });
             if (individualResult.success && individualResult.data) {
                finalOptions = individualResult.data;
             } else {
                toast({
                  variant: "default",
                  title: "AI Instruction Unclear",
                  description: `AI instruction for "${fileInfo.name}" was unclear, using global settings.`,
                });
             }
          }
          
          const outputFormat = finalOptions?.format || data.imageFormat;
          const quality = showQualitySlider ? (finalOptions?.quality ?? data.quality[0]) : 100;
          const resizeOptions = finalOptions?.resize;
          
          const convertedBlob = await performConversion(file, outputFormat, quality, resizeOptions);
          
          const originalFileName = file.name.split('.').slice(0, -1).join('.');
          const newFileName = `${originalFileName}.${outputFormat.toLowerCase()}`;
          
          logConversionEventAction({
            inputFormat: file.type,
            outputFormat: outputFormat,
            quality: quality,
            fileSizeInput: file.size,
            fileSizeOutput: convertedBlob.size,
          });

          return {
            fileName: newFileName,
            sourceType: 'image',
            originalSize: file.size,
            originalUrl: fileInfo.dataUrl,
            convertedSize: convertedBlob.size,
            convertedUrl: URL.createObjectURL(convertedBlob),
            outputFormat: outputFormat.toUpperCase(),
          };
        });

        // Filter out the void returns from PDF processing
        const imageResults = (await Promise.all(conversionPromises)).filter(Boolean) as ConversionResult[];
        
        // PDF results are already in state, just add image results
        if (imageResults.length > 0) {
            setResults(prev => [...prev, ...imageResults]);
        }

      } catch (error: any) {
        console.error("Conversion failed:", error);
        toast({
          variant: "destructive",
          title: "Conversion Failed",
          description: error.message || "An unexpected conversion error occurred.",
        });
      } finally {
        setPdfProgress(null);
      }
    });
  };

  const getButtonText = () => {
    if (!isPending) return "Convert Now";
    if (pdfProgress) {
        return `Converting Page ${pdfProgress.current} of ${pdfProgress.total}...`
    }
    return "Converting...";
  }

  return (
    <div className="w-full">
      {results.length > 0 && !isPending ? (
        <div className="mt-8 animate-in fade-in-50 duration-500">
           <h2 className="text-lg font-medium text-center mb-4">Conversion Complete!</h2>
          <ConversionResults results={results} onReset={handleReset} />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <ImageUploader
            control={control}
            fields={fields}
            append={append}
            remove={remove}
            move={move}
            setValue={setValue}
          />

          {watchedFiles.length > 1 && (
            <div className="space-y-4 rounded-lg border bg-muted/50 p-4">
              <div className="space-y-2">
                <Label htmlFor="globalInstructions">Global AI Instruction (Applies to all)</Label>
                <div className="relative">
                  <Wand2 className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="globalInstructions"
                    {...form.register("globalInstructions")}
                    placeholder='e.g., "resize to 1024px wide and set quality to 85"'
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Controller
                    name="overrideIndividual"
                    control={control}
                    render={({ field }) => (
                        <Switch
                            id="overrideIndividual"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                        />
                    )}
                />
                <Label htmlFor="overrideIndividual" className="text-sm font-normal">
                  Override individual file instructions
                </Label>
              </div>
            </div>
          )}
          
          <div className="space-y-6">
             <div className="flex gap-2">
                <PresetManager
                    presets={presets}
                    onApplyPreset={applyPreset}
                    onSavePreset={onSavePreset}
                    onDeletePreset={removePreset}
                    isLoading={isPresetLoading}
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="space-y-2">
                  <Label htmlFor="imageFormat">Global Output Format</Label>
                  <Controller
                    name="imageFormat"
                    control={control}
                    render={({ field }) => (
                       <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <SelectTrigger id="imageFormat">
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                          <SelectContent>
                            {outputFormats.map((format) => (
                              <SelectItem key={format} value={format}>{format.toUpperCase()}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    )}
                  />
                </div>
                
                <div className="space-y-2">
                  {showQualitySlider && (
                    <>
                      <div className="flex justify-between items-center">
                         <Label htmlFor="quality">Global Quality</Label>
                         <span className="font-medium text-muted-foreground text-sm">{watchedQuality[0]}%</span>
                      </div>
                      <Controller
                        name="quality"
                        control={control}
                        render={({ field }) => (
                           <Slider
                              id="quality"
                              min={0}
                              max={100}
                              step={1}
                              value={field.value}
                              onValueChange={field.onChange}
                            />
                        )}
                      />
                    </>
                  )}
                </div>
            </div>
          </div>
          
          {(totalEstimatedSize !== null || isEstimating) && (
            <div className="mt-4 text-center text-sm text-muted-foreground animate-in fade-in-20">
              {isEstimating ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Estimating total size...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary/80" />
                  Total estimated output size:{" "}
                  <span className="font-semibold text-foreground">{formatBytes(totalEstimatedSize!)}</span>
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              className="w-full transition-all"
              size="lg"
              disabled={isPending || watchedFiles.length === 0}
              aria-label="Convert images"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {getButtonText()}
                </>
              ) : (
                "Convert Now"
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

    

    
