
"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { CloudUpload, X, GripVertical, Wand2, AlertTriangle } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useToast } from "@/hooks/use-toast";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import type { Control, UseFieldArrayAppend, UseFieldArrayMove, UseFieldArrayRemove, UseFormSetValue } from "react-hook-form";
import type { ConversionFormValues, FileWithInstructions } from "@/lib/types";
import { Input } from "./ui/input";
import { OnboardingTooltip } from "./onboarding-tooltip";
import DxfParser from 'dxf-parser';

interface ImageUploaderProps {
  control: Control<ConversionFormValues>;
  fields: FileWithInstructions[];
  append: UseFieldArrayAppend<ConversionFormValues, "files">;
  remove: UseFieldArrayRemove;
  move: UseFieldArrayMove;
  setValue: UseFormSetValue<ConversionFormValues>;
}

const ALLOWED_FILE_TYPES = [
    "image/jpeg", 
    "image/png", 
    "image/webp", 
    "image/gif", 
    "image/heic", 
    "application/pdf",
    "application/photoshop",
    "image/vnd.adobe.photoshop", // Common PSD MIME types
    "application/x-photoshop",
    "image/vnd.dxf", // DXF MIME type
    "application/dxf",
];
const formatBadges = ["JPEG", "PNG", "WebP", "GIF", "HEIC", "PDF", "PSD", "DXF"];
const LARGE_FILE_THRESHOLD = 50 * 1024 * 1024; // 50MB

function formatBytes(bytes: number) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}


export function ImageUploader({ control, fields, append, remove, move, setValue }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = useCallback(
    async (selectedFiles: FileList | null) => {
      if (!selectedFiles) return;

      const newFiles: File[] = [];
      const invalidFiles: string[] = [];
      const fileInfosPromises: Promise<FileWithInstructions>[] = [];

      for (const file of Array.from(selectedFiles)) {
        const fileType = file.type.toLowerCase();
        const fileName = file.name.toLowerCase();
        
        let processedFile = file;
        let finalType = file.type;

        if (fileName.endsWith('.heic') || fileName.endsWith('.heif')) {
            finalType = 'image/heic';
        } else if (fileName.endsWith('.psd')) {
            finalType = 'application/photoshop';
        } else if (fileName.endsWith('.dxf')) {
            finalType = 'image/vnd.dxf';
        }

        if (ALLOWED_FILE_TYPES.some(type => finalType.startsWith(type) || fileName.endsWith('.dxf'))) {
            processedFile = new File([file], file.name, { type: finalType });
            
            const fileInfoPromise = (async (): Promise<FileWithInstructions> => {
                let svgPreview: string | undefined = undefined;
                if (finalType === 'image/vnd.dxf') {
                    try {
                        const fileText = await file.text();
                        const parser = new DxfParser();
                        const dxf = parser.parseSync(fileText);
                        if (!dxf) throw new Error("DXF parsing returned null");
                        svgPreview = parser.toSVG(dxf);
                    } catch (e: any) {
                        toast({
                          variant: "destructive",
                          title: `DXF Parsing Error`,
                          description: e.message || "Could not parse DXF file. It may contain unsupported entities.",
                        });
                        svgPreview = `<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><text y="50" x="10" fill="red">DXF Error</text></svg>`;
                    }
                }
                
                return { 
                    fileId: `${file.name}-${file.lastModified}-${file.size}-${Math.random()}`,
                    name: file.name, 
                    size: file.size, 
                    type: finalType,
                    objectUrl: svgPreview ? `data:image/svg+xml;base64,${btoa(svgPreview)}` : URL.createObjectURL(processedFile),
                    svgPreview,
                    file: processedFile,
                    individualInstructions: "" 
                };
            })();
            fileInfosPromises.push(fileInfoPromise);
        } else {
            invalidFiles.push(file.name);
        }
      }
      
      if (invalidFiles.length > 0) {
        toast({
          variant: "destructive",
          title: "Unsupported File Type",
          description: `The following files were not added: ${invalidFiles.join(', ')}`,
        });
      }

      const fileInfos = await Promise.all(fileInfosPromises);
      append(fileInfos);
    },
    [append, toast]
  );
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  const handleRemoveFile = (index: number) => {
    const fileToRemove = fields[index];
    URL.revokeObjectURL(fileToRemove.objectUrl);
    remove(index);
  };
  
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    move(result.source.index, result.destination.index);
  };

  useEffect(() => {
    return () => {
      fields.forEach((file: any) => URL.revokeObjectURL(file.objectUrl));
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const instructionInput = (index: number) => {
    const isPsdOrPdfOrDxf = ['application/pdf', 'application/photoshop', 'image/vnd.adobe.photoshop', 'image/vnd.dxf'].includes(fields[index].type);
    return (
        <div className="relative">
        <Wand2 className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
            {...control.register(`files.${index}.individualInstructions`)}
            placeholder="Individual AI instructions..."
            className="pl-8 h-8 text-xs pr-8"
            disabled={isPsdOrPdfOrDxf}
            title={isPsdOrPdfOrDxf ? "AI instructions are not available for PDF, PSD or DXF files." : "Individual AI instructions"}
        />
        </div>
    );
  };

  const getPreviewSrc = (fileType: string, objectUrl: string) => {
    if (fileType === 'application/pdf') return '/pdf-icon.png';
    if (['application/photoshop', 'image/vnd.adobe.photoshop'].includes(fileType)) return '/psd-icon.png';
    if (fileType === 'image/vnd.dxf') return objectUrl;
    return objectUrl;
  }

  return (
      <>
        <div
            className={cn(
            "relative flex flex-col items-center justify-center w-full transition-colors duration-300 border-2 border-dashed rounded-lg cursor-pointer",
            isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-muted/50",
            fields.length === 0 && "p-8",
            fields.length > 0 && "p-4 cursor-default border-solid hover:border-border"
            )}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fields.length === 0 && fileInputRef.current?.click()}
        >
            <input
            ref={fileInputRef}
            type="file"
            accept={[...ALLOWED_FILE_TYPES, ".heic", ".heif", ".psd", ".dxf"].join(",")}
            multiple
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files)}
            />
            {fields.length === 0 ? (
            <div className="text-center space-y-4 text-muted-foreground">
                <div className="flex justify-center">
                <CloudUpload className="h-10 w-10" />
                </div>
                <p className="font-medium text-foreground">
                Drag & drop your images here
                </p>
                <div className="flex items-center justify-center flex-wrap gap-2">
                    {formatBadges.map(format => (
                    <Badge key={format} variant="secondary" className="text-xs">{format}</Badge>
                    ))}
                </div>
            </div>
            ) : (
            <div className="w-full space-y-4">
                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="files-droppable">
                        {(provided) => (
                            <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3">
                                {fields.map((field, index) => (
                                    <Draggable key={field.fileId} draggableId={field.fileId!} index={index}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                className={cn(
                                                    "p-3 bg-background rounded-lg border flex items-center gap-4",
                                                    snapshot.isDragging && "shadow-lg ring-2 ring-primary"
                                                )}
                                            >
                                                <div {...provided.dragHandleProps} className="cursor-grab text-muted-foreground">
                                                    <GripVertical className="h-5 w-5" />
                                                </div>
                                                <Image
                                                    src={getPreviewSrc(field.type, field.objectUrl)}
                                                    alt={field.name}
                                                    width={64}
                                                    height={64}
                                                    className="w-16 h-16 object-contain rounded-md border flex-shrink-0"
                                                />
                                                <div className="flex-grow space-y-1 min-w-0">
                                                    <p className="text-sm font-medium leading-none truncate break-all">{field.name}</p>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-xs text-muted-foreground">{formatBytes(field.size)}</p>
                                                        {field.size > LARGE_FILE_THRESHOLD && (
                                                            <div className="flex items-center gap-1 text-xs text-amber-600" title="Large file, conversion may be slow.">
                                                                <AlertTriangle className="h-3 w-3"/>
                                                                <span>Large File</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {index === 0 ? (
                                                    <OnboardingTooltip
                                                        tooltipId="ai-instructions"
                                                        title="Use AI Instructions"
                                                        description="Try things like 'resize to 500px wide', 'make it sepia', or 'compress to 80% quality'."
                                                        side="bottom"
                                                        align="start"
                                                    >
                                                        {instructionInput(index)}
                                                    </OnboardingTooltip>
                                                    ) : (
                                                    instructionInput(index)
                                                    )}
                                                </div>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground flex-shrink-0" onClick={() => handleRemoveFile(index)}>
                                                    <X className="h-4 w-4" />
                                                    <span className="sr-only">Remove</span>
                                                </Button>
                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>

                <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                }}
                >
                <CloudUpload className="mr-2 h-4 w-4" />
                Add More Files
                </Button>
            </div>
            )}
        </div>
      </>
  );
}

    