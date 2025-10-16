
"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Wand2,
  Loader2,
  AlertCircle,
  Save,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@/hooks/use-debounce";
import {
  generateOptionsFromNaturalLanguage,
  logConversionEventAction
} from "@/lib/actions";
import { Card, CardContent } from "./ui/card";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import type { ImageConversionOptionsOutput, ConversionResult, ConversionFormValues as FormValues, Preset } from "@/lib/types";
import { conversionFormSchema as formSchema } from "@/lib/types";
import heicConvert from 'heic-convert';
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { PresetManager } from "./preset-manager";
import { usePresets } from "@/hooks/use-presets";


// Helper to convert a dataURL to a File object
async function dataUrlToFile(dataUrl: string, fileName: string): Promise<File> {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], fileName, { type: blob.type });
}

function formatBytes(bytes: number, decimals = 2) {
    if (!bytes || bytes <= 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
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
        avif: 'AVIF'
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
  const [estimatedSize, setEstimatedSize] = useState<number | null>(null);

  const [aiOptions, setAiOptions] = useState<ImageConversionOptionsOutput | null>(null);
  const [isGeneratingOptions, setIsGeneratingOptions] = useState(false);
  const { presets, addPreset, removePreset, isPresetLoading } = usePresets();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      files: [],
      imageFormat: "jpeg",
      quality: [80],
      additionalInstructions: "",
    },
  });

  const { watch, control, handleSubmit, setValue, reset, getValues } = form;
  const watchedFiles = watch("files");
  const watchedInstructions = watch("additionalInstructions");
  const watchedQuality = watch("quality");
  const watchedFormat = watch("imageFormat");
  const debouncedInstructions = useDebounce(watchedInstructions, 750);
  const debouncedQuality = useDebounce(watchedQuality, 300);

  const showQualitySlider = ["jpeg", "webp", "avif", "gif"].includes(watchedFormat);

  const handleGenerateOptions = useCallback(async () => {
    if (!debouncedInstructions || debouncedInstructions.trim().length < 5) {
      setAiOptions(null);
      return;
    }
    setIsGeneratingOptions(true);
    const result = await generateOptionsFromNaturalLanguage({
      additionalInstructions: debouncedInstructions,
    });
    if (result.success && result.data) {
      setAiOptions(result.data);
      if (result.data.format) setValue("imageFormat", result.data.format);
      if (result.data.quality) setValue("quality", [result.data.quality]);
    }
    setIsGeneratingOptions(false);
  }, [debouncedInstructions, setValue]);

  useEffect(() => {
    handleGenerateOptions();
  }, [handleGenerateOptions]);


  const updateEstimatedSize = useCallback(async () => {
    if (watchedFiles.length === 0) {
      setEstimatedSize(null);
      return;
    }
    try {
        const fileInfo = watchedFiles[0];
        const file = await dataUrlToFile(fileInfo.dataUrl, fileInfo.name);
        const quality = showQualitySlider ? debouncedQuality[0] : 100;
        const resizeOptions = aiOptions?.resize;
        const estimatedBlob = await performConversion(file, watchedFormat, quality, resizeOptions);
        setEstimatedSize(estimatedBlob.size);
    } catch (error) {
        console.error("Could not estimate file size:", error);
        setEstimatedSize(null);
    }
  }, [watchedFiles, watchedFormat, debouncedQuality, showQualitySlider, aiOptions]);

  useEffect(() => {
    updateEstimatedSize();
  }, [updateEstimatedSize]);


  const handleReset = () => {
    setResults([]);
    setAiOptions(null);
    setEstimatedSize(null);
    reset({
      files: [],
      imageFormat: "jpeg",
      quality: [80],
      additionalInstructions: "",
    });
  }

  const applyPreset = useCallback((preset: Preset) => {
    setValue("imageFormat", preset.settings.imageFormat);
    setValue("quality", preset.settings.quality);
    setValue("additionalInstructions", preset.settings.additionalInstructions || "");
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
        additionalInstructions: currentSettings.additionalInstructions,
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
    startTransition(async () => {
      try {
        const conversionPromises = data.files.map(async (fileInfo) => {
          const file = await dataUrlToFile(fileInfo.dataUrl, fileInfo.name);
          
          const outputFormat = aiOptions?.format || data.imageFormat;
          const quality = showQualitySlider ? (aiOptions?.quality ? aiOptions.quality : data.quality[0]) : 100;
          
          const convertedBlob = await performConversion(file, outputFormat, quality, aiOptions?.resize);
          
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
            originalSize: file.size,
            originalUrl: fileInfo.dataUrl,
            convertedSize: convertedBlob.size,
            convertedUrl: URL.createObjectURL(convertedBlob),
            outputFormat: outputFormat.toUpperCase(),
          };
        });

        const conversionResults = await Promise.all(conversionPromises);
        setResults(conversionResults);

      } catch (error: any) {
        console.error("Conversion failed:", error);
        toast({
          variant: "destructive",
          title: "Conversion Failed",
          description: error.message || "An unexpected conversion error occurred.",
        });
      }
    });
  };

  return (
    <div className="w-full">
      {results.length > 0 ? (
        <div className="mt-8 animate-in fade-in-50 duration-500">
           <h2 className="text-lg font-medium text-center mb-4">Conversion Complete!</h2>
          <ConversionResults results={results} onReset={handleReset} />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <Controller
            name="files"
            control={control}
            render={({ field, fieldState }) => (
              <ImageUploader
                value={field.value}
                onValueChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          
          <div className="space-y-6">
            <PresetManager
                presets={presets}
                onApplyPreset={applyPreset}
                onSavePreset={onSavePreset}
                onDeletePreset={removePreset}
                isLoading={isPresetLoading}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="space-y-2">
                  <Label htmlFor="imageFormat">Output Format</Label>
                  <Controller
                    name="imageFormat"
                    control={control}
                    render={({ field }) => (
                       <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <SelectTrigger id="imageFormat">
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="jpeg">JPEG</SelectItem>
                            <SelectItem value="png">PNG</SelectItem>
                            <SelectItem value="gif">GIF</SelectItem>
                            <SelectItem value="webp">WebP</SelectItem>
                            <SelectItem value="avif">AVIF</SelectItem>
                          </SelectContent>
                        </Select>
                    )}
                  />
                </div>
                
                <div className="space-y-2">
                  {showQualitySlider && (
                    <>
                      <div className="flex justify-between items-center">
                         <Label htmlFor="quality">Quality</Label>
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

            {watchedFiles.length > 0 && estimatedSize !== null && (
               <p className="text-xs text-muted-foreground text-center">
                  Estimated size: <span className="font-medium text-foreground">{formatBytes(estimatedSize)}</span>
               </p>
            )}

             <div className="space-y-2">
              <Label htmlFor="additionalInstructions">
                <div className="flex items-center gap-2">
                  <Wand2 className="h-4 w-4" />
                  <span>Or, tell the AI what you want</span>
                </div>
              </Label>
              <Controller
                name="additionalInstructions"
                control={control}
                render={({ field }) => (
                  <Textarea
                    id="additionalInstructions"
                    placeholder="e.g., make it a high quality webp and resize to 500px wide"
                    {...field}
                  />
                )}
              />
            </div>
             
            {(isGeneratingOptions || aiOptions) && (
              <Card className="bg-muted/50 border-dashed">
                <CardContent className="p-4 text-sm">
                  {isGeneratingOptions ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>AI is analyzing your instructions...</span>
                    </div>
                  ) : aiOptions ? (
                    <div className="space-y-1">
                       {aiOptions.targetFileSize && (
                        <Alert variant="default" className="mb-4 bg-background">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Target File Size Not Supported</AlertTitle>
                          <AlertDescription>
                            The app does not yet support converting to a specific file size like "{aiOptions.targetFileSize}". Please use the Quality slider to adjust file size.
                          </AlertDescription>
                        </Alert>
                      )}
                      <p className="font-medium text-foreground">AI Settings Applied:</p>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        {aiOptions.format && <li>Format: <span className="font-semibold text-foreground">{aiOptions.format.toUpperCase()}</span></li>}
                        {aiOptions.quality && <li>Quality: <span className="font-semibold text-foreground">{aiOptions.quality}%</span></li>}
                        {aiOptions.resize && (
                          <li>Resize: <span className="font-semibold text-foreground">{aiOptions.resize.width || 'auto'}px &times; {aiOptions.resize.height || 'auto'}px</span></li>
                        )}
                         {!aiOptions.format && !aiOptions.resize && !aiOptions.quality && !aiOptions.targetFileSize && (
                          <li>No settings were detected. Using manual controls.</li>
                        )}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            )}
          </div>
          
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
                  Converting...
                </>
              ) : (
                "Convert Now"
              )}
            </Button>
            <PresetManager
              isSaveButton
              presets={presets}
              onSavePreset={onSavePreset}
              onDeletePreset={removePreset}
              isLoading={isPresetLoading}
              onApplyPreset={applyPreset}
            />
          </div>
        </form>
      )}
    </div>
  );
}
