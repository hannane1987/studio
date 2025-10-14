
"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Wand2,
  Loader2,
  ChevronDown,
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
  convertImagesAction,
  generateOptionsFromNaturalLanguage,
  type ConversionResult,
} from "@/lib/actions";
import type { ImageConversionOptionsOutput } from "@/ai/flows/image-conversion-options";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "./ui/card";
import { Label } from "./ui/label";

const formSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
        dataUrl: z.string(),
      })
    )
    .nonempty({ message: "Please upload at least one image." }),
  imageFormat: z.string().default("jpeg"),
  additionalInstructions: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function ConversionForm() {
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<ConversionResult[]>([]);
  const { toast } = useToast();

  const [aiOptions, setAiOptions] = useState<ImageConversionOptionsOutput | null>(null);
  const [isGeneratingOptions, setIsGeneratingOptions] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      files: [],
      imageFormat: "jpeg",
      additionalInstructions: "",
    },
  });

  const { watch, control, handleSubmit } = form;
  const watchedFiles = watch("files");
  const watchedFormat = watch("imageFormat");
  const watchedInstructions = watch("additionalInstructions");
  const debouncedInstructions = useDebounce(watchedInstructions, 750);

  const handleGenerateOptions = useCallback(async () => {
    if (!debouncedInstructions || debouncedInstructions.trim().length < 10) {
      setAiOptions(null);
      return;
    }
    setIsGeneratingOptions(true);
    const result = await generateOptionsFromNaturalLanguage({
      imageFormat: watchedFormat,
      additionalInstructions: debouncedInstructions,
    });
    if (result.success) {
      setAiOptions(result.data!);
    }
    setIsGeneratingOptions(false);
  }, [debouncedInstructions, watchedFormat]);

  useEffect(() => {
    handleGenerateOptions();
  }, [handleGenerateOptions]);

  const onSubmit = (data: FormValues) => {
    setResults([]);
    startTransition(async () => {
      const fileData = data.files.map(({ name, size, type }) => ({
        name,
        size,
        type,
      }));
      const response = await convertImagesAction({ ...data, files: fileData });

      if (response.success) {
        setResults(response.data!);
      } else {
        toast({
          variant: "destructive",
          title: "Conversion Failed",
          description: response.error,
        });
      }
    });
  };

  return (
    <div className="w-full">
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
        
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-sm font-medium hover:no-underline">
              <div className="flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                <span>Advanced Options</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="imageFormat">Output Format</Label>
                    <Controller
                      name="imageFormat"
                      control={control}
                      render={({ field }) => (
                         <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger id="imageFormat">
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="jpeg">JPEG</SelectItem>
                              <SelectItem value="png">PNG</SelectItem>
                              <SelectItem value="gif">GIF</SelectItem>
                              <SelectItem value="webp">WEBP</SelectItem>
                            </SelectContent>
                          </Select>
                      )}
                    />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label htmlFor="additionalInstructions">
                      Instructions (e.g., "compress to 50kb", "resize to 512x512")
                    </Label>
                    <Controller
                      name="additionalInstructions"
                      control={control}
                      render={({ field }) => (
                        <Textarea
                          id="additionalInstructions"
                          placeholder="Tell our AI what you want to do..."
                          {...field}
                        />
                      )}
                    />
                  </div>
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
                        <p className="font-medium text-foreground">AI Settings Applied:</p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1">
                          <li>Format: <span className="font-semibold text-foreground">{aiOptions.format}</span></li>
                          <li>Compression: <span className="font-semibold text-foreground">{aiOptions.compression}%</span></li>
                          {aiOptions.resize && (
                            <li>Resize: <span className="font-semibold text-foreground">{aiOptions.resize.width}px &times; {aiOptions.resize.height}px</span></li>
                          )}
                        </ul>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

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
      </form>
      
      {results.length > 0 && (
        <div className="mt-8 animate-in fade-in-50 duration-500">
           <h2 className="text-lg font-medium text-center mb-4">Conversion Complete!</h2>
          <ConversionResults results={results} />
        </div>
      )}
    </div>
  );
}
