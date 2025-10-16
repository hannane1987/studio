
"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { CloudUpload, X, GripVertical, Wand2, Copy } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useToast } from "@/hooks/use-toast";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import type { Control, UseFieldArrayAppend, UseFieldArrayMove, UseFieldArrayRemove, UseFormSetValue } from "react-hook-form";
import type { ConversionFormValues, FileWithInstructions } from "@/lib/types";
import { Input } from "./ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

interface ImageUploaderProps {
  control: Control<ConversionFormValues>;
  fields: FileWithInstructions[];
  append: UseFieldArrayAppend<ConversionFormValues, "files">;
  remove: UseFieldArrayRemove;
  move: UseFieldArrayMove;
  setValue: UseFormSetValue<ConversionFormValues>;
}

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/gif"];
const formatBadges = ["JPEG", "PNG", "WebP", "GIF", "HEIC"];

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
    (selectedFiles: FileList | null) => {
      if (!selectedFiles) return;

      const newFiles: File[] = [];
      const invalidFiles: string[] = [];

      Array.from(selectedFiles).forEach((file) => {
        if (ALLOWED_FILE_TYPES.includes(file.type) || file.name.toLowerCase().endsWith('.heic')) {
          newFiles.push(file);
        } else {
          invalidFiles.push(file.name);
        }
      });
      
      if (invalidFiles.length > 0) {
        toast({
          variant: "destructive",
          title: "Unsupported File Type",
          description: `The following files were not added: ${invalidFiles.join(', ')}`,
        });
      }

      const fileInfos = newFiles.map(file => ({ 
        name: file.name, 
        size: file.size, 
        type: file.type, 
        dataUrl: URL.createObjectURL(file),
        individualInstructions: "" 
      }));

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
    URL.revokeObjectURL(fileToRemove.dataUrl);
    remove(index);
  };
  
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    move(result.source.index, result.destination.index);
  };

  const handleApplyToAll = (instruction: string) => {
    fields.forEach((field, index) => {
      if (!field.individualInstructions) {
        setValue(`files.${index}.individualInstructions`, instruction);
      }
    });
    toast({
      title: "Instructions Applied",
      description: "Applied to all other images without custom instructions.",
    });
  };


  useEffect(() => {
    return () => {
      fields.forEach((file: any) => URL.revokeObjectURL(file.dataUrl));
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  return (
    <TooltipProvider>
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
          accept={ALLOWED_FILE_TYPES.join(",")}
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
                                <Draggable key={field.id} draggableId={field.id} index={index}>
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
                                                src={field.dataUrl}
                                                alt={field.name}
                                                width={64}
                                                height={64}
                                                className="w-16 h-16 object-cover rounded-md border"
                                            />
                                            <div className="flex-grow space-y-1">
                                                <p className="text-sm font-medium leading-none truncate">{field.name}</p>
                                                <p className="text-xs text-muted-foreground">{formatBytes(field.size)}</p>
                                                <div className="relative">
                                                   <Wand2 className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                   <Input
                                                      {...control.register(`files.${index}.individualInstructions`)}
                                                      placeholder="Individual AI instructions..."
                                                      className="pl-8 h-8 text-xs pr-8"
                                                    />
                                                    {index === 0 && fields.length > 1 && (
                                                      <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Button 
                                                              type="button" 
                                                              variant="ghost"
                                                              size="icon"
                                                              className="absolute right-0 top-1/2 -translate-y-1/2 h-8 w-8"
                                                              onClick={() => handleApplyToAll(field.individualInstructions || '')}>
                                                                <Copy className="h-4 w-4" />
                                                            </Button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                          <p>Apply to all other empty fields</p>
                                                        </TooltipContent>
                                                      </Tooltip>
                                                    )}
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleRemoveFile(index)}>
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
    </TooltipProvider>
  );
}
