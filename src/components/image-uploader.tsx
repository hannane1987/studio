
"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { CloudUpload, X, GripVertical } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useToast } from "@/hooks/use-toast";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";

interface FileWithPreview extends File {
  preview: string;
}

interface ImageUploaderProps {
  value: any[];
  onValueChange: (files: any[]) => void;
  error?: string;
}

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/gif"];
const formatBadges = ["JPEG", "PNG", "WebP", "GIF", "HEIC"];

export function ImageUploader({ value: files = [], onValueChange, error }: ImageUploaderProps) {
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
        dataUrl: URL.createObjectURL(file) 
      }));

      onValueChange([...files, ...fileInfos]);
    },
    [files, onValueChange, toast]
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

  const removeFile = (index: number) => {
    const newFiles = [...files];
    const removedFile = newFiles.splice(index, 1)[0];
    URL.revokeObjectURL(removedFile.dataUrl);
    onValueChange(newFiles);
  };
  
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(files);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    onValueChange(items);
  };


  useEffect(() => {
    return () => {
      files.forEach((file: any) => URL.revokeObjectURL(file.dataUrl));
    };
  }, []); 

  return (
    <div>
      <div
        className={cn(
          "relative flex flex-col items-center justify-center w-full p-8 transition-colors duration-300 border-2 border-dashed rounded-lg cursor-pointer",
          isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-muted/50",
          error ? "border-destructive" : "",
          files.length > 0 && "p-4 cursor-default"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => files.length === 0 && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_FILE_TYPES.join(",")}
          multiple
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files)}
        />
        {files.length === 0 ? (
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
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="files-droppable" direction="horizontal">
              {(provided) => (
                <div 
                    ref={provided.innerRef} 
                    {...provided.droppableProps}
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                >
                  {files.map((file, index) => (
                     <Draggable key={file.dataUrl} draggableId={file.dataUrl} index={index}>
                        {(provided, snapshot) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={cn(
                                    "relative group aspect-square transition-shadow",
                                    snapshot.isDragging && "shadow-2xl z-10"
                                )}
                            >
                                <div className="absolute top-1 left-1 z-10 cursor-grab" {...provided.dragHandleProps}>
                                    <GripVertical className="h-5 w-5 text-white/70 drop-shadow-md" />
                                </div>
                                <Image
                                  src={file.dataUrl}
                                  alt={file.name}
                                  width={150}
                                  height={150}
                                  className="w-full h-full object-cover rounded-md border"
                                  onLoad={() => {
                                    // This is to ensure the URL is not revoked before the image is loaded
                                  }}
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-md">
                                   <Button variant="destructive" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); removeFile(index); }}>
                                      <X className="h-4 w-4" />
                                      <span className="sr-only">Remove {file.name}</span>
                                   </Button>
                                </div>
                                 <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 truncate rounded-b-md">
                                    {file.name}
                                </div>
                            </div>
                        )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="flex items-center justify-center aspect-square border-2 border-dashed rounded-md text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                    >
                        <CloudUpload className="h-8 w-8" />
                        <span className="sr-only">Add more files</span>
                    </button>
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
