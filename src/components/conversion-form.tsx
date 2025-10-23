
"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles, Wand2, XCircle } from "lucide-react";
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
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import type { ConversionResult, ConversionFormValues as FormValues, Preset, FileWithInstructions } from "@/lib/types";
import { conversionFormSchema as formSchema } from "@/lib/types";
import { PresetManager } from "./preset-manager";
import { usePresets } from "@/hooks/use-presets";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "./ui/input";
import { Switch } from "./ui/switch";
import type { WorkerMessage, WorkerPayload } from "@/workers/conversion.worker";

// Helper to format bytes
function formatBytes(bytes: number) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}


export function ConversionForm() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<ConversionResult[]>([]);
  const { toast } = useToast();
  const { presets, addPreset, removePreset, isPresetLoading } = usePresets();
  const [totalEstimatedSize, setTotalEstimatedSize] = useState<number | null>(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [conversionProgress, setConversionProgress] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);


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
  const imageFilesToEstimate = useMemo(() => watchedFiles.filter(f => !['application/pdf', 'application/photoshop', 'image/vnd.adobe.photoshop', 'image/vnd.dxf'].includes(f.type)), [watchedFiles]);

  const debouncedQuality = useDebounce(watchedQuality, 500);
  const debouncedFormat = useDebounce(watchedFormat, 500);

  const containsPdf = useMemo(() => watchedFiles.some(file => file.type === 'application/pdf'), [watchedFiles]);
  const containsPsd = useMemo(() => watchedFiles.some(file => ['application/photoshop', 'image/vnd.adobe.photoshop'].includes(file.type)), [watchedFiles]);
  const containsDxf = useMemo(() => watchedFiles.some(file => ['image/vnd.dxf'].includes(file.type)), [watchedFiles]);
  const containsImages = useMemo(() => watchedFiles.some(file => file.type.startsWith('image/')), [watchedFiles]);

  const outputFormats = useMemo(() => {
    let formats = ["jpeg", "png", "gif", "webp", "avif"];
    // Allow converting images to a single PDF
    if (containsImages && !containsPdf && !containsPsd && !containsDxf) {
      formats.push("pdf");
    }
    // Allow compressing an uploaded PDF to a new PDF
    if (containsPdf) {
        if (!formats.includes('pdf')) formats.push("pdf");
    }
    if (containsDxf) {
        if (!formats.includes('svg')) formats.push("svg");
        if (!formats.includes('png')) formats.push("png");
    }
    return formats;
  }, [containsImages, containsPdf, containsPsd, containsDxf]);
  
  useEffect(() => {
    if (!outputFormats.includes(watchedFormat)) {
      setValue("imageFormat", "jpeg");
    }
  }, [outputFormats, watchedFormat, setValue]);

  const showQualitySlider = useMemo(() => {
    return ["jpeg", "webp", "avif", "gif", "pdf"].includes(watchedFormat) || (containsDxf && watchedFormat === 'png');
  }, [watchedFormat, containsDxf]);

  // Web Worker setup and cleanup
  useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/conversion.worker.ts', import.meta.url));

    workerRef.current.onmessage = (event: MessageEvent<WorkerMessage>) => {
        const { type, payload } = event.data;
        
        switch (type) {
            case 'PROGRESS':
                setConversionProgress(payload as string);
                break;
            case 'RESULT':
                const result = payload as ConversionResult;
                // Create a new URL for the blob as it can't be transferred from the worker
                const newUrl = URL.createObjectURL((payload as any).blob);
                setResults(prev => [...prev, { ...result, convertedUrl: newUrl }]);
                break;
            case 'DONE':
                setIsProcessing(false);
                setConversionProgress(null);
                break;
            case 'ERROR':
                toast({
                  variant: "destructive",
                  title: "Conversion Failed",
                  description: payload as string || "An unexpected error occurred in the worker.",
                });
                setIsProcessing(false);
                setConversionProgress(null);
                break;
            case 'ESTIMATE':
                setTotalEstimatedSize((payload as any).totalSize);
                setIsEstimating(false);
                break;
        }
    };
    
    // Terminate worker on component unmount
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [toast]);


  // Effect to calculate estimated size for all image files using the worker
  useEffect(() => {
    if (imageFilesToEstimate.length > 0 && !isProcessing && !['pdf', 'svg'].includes(debouncedFormat) && !containsPsd && !containsDxf) {
      setIsEstimating(true);
      const quality = showQualitySlider ? debouncedQuality[0] : 100;
      
      const payload: WorkerPayload = {
          files: imageFilesToEstimate,
          imageFormat: debouncedFormat,
          quality
      };

      workerRef.current?.postMessage({ type: 'ESTIMATE', payload });

    } else {
      setTotalEstimatedSize(null);
    }
  }, [
    debouncedQuality,
    debouncedFormat,
    imageFilesToEstimate,
    isProcessing,
    showQualitySlider,
    containsPsd,
    containsDxf
  ]);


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

  const handleCancel = () => {
    if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = new Worker(new URL('../workers/conversion.worker.ts', import.meta.url)); // Re-create for next use
    }
    setIsProcessing(false);
    setConversionProgress(null);
    toast({
        title: "Conversion Cancelled",
        description: "The conversion process has been stopped.",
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
        additionalInstructions: currentSettings.globalInstructions || '', 
      }
    };
    addPreset(newPreset);
    toast({
      title: "Preset Saved",
      description: `The "${name}" preset has been saved.`,
    });
  };

  const onSubmit = async (data: FormValues) => {
    setResults([]);
    setIsProcessing(true);
    setConversionProgress("Starting conversion...");

    // Can't transfer File objects with their methods, so we need to process them
    const filesForWorker = data.files.map(f => ({
        ...f,
        file: f.file, // Pass the File object itself
    }));
    
    // We can't pass the function in the worker, so we fetch the options here
    const instructionsToProcess = filesForWorker.map(f => {
      let instruction = f.individualInstructions;
      if (data.globalInstructions) {
        if (data.overrideIndividual) {
          instruction = data.globalInstructions;
        } else {
          instruction = instruction || data.globalInstructions;
        }
      }
      return instruction || "";
    });

    // We can't use server actions in a static build, so AI processing is disabled for now.
    // In a real app, this would be a cloud function call.
    const allOptions: (any | null)[] = new Array(filesForWorker.length).fill(null);

    const payload: WorkerPayload = {
        ...data,
        files: filesForWorker,
        // @ts-ignore
        aiOptions: allOptions
    };

    workerRef.current?.postMessage({ type: 'CONVERT', payload });
  };

  return (
    <div className="w-full">
      {results.length > 0 && !isProcessing ? (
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

          <div className="flex items-center gap-4">
            <Button
              type="submit"
              className="w-full transition-all"
              size="lg"
              disabled={isProcessing || watchedFiles.length === 0}
              aria-label="Convert images"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {conversionProgress || "Processing..."}
                </>
              ) : (
                "Convert Now"
              )}
            </Button>
            {isProcessing && (
                <Button variant="destructive" size="icon" onClick={handleCancel} title="Cancel Conversion">
                    <XCircle className="h-5 w-5" />
                </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
