
"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { CloudUpload, X } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface FileWithPreview extends File {
  preview: string;
}

interface ImageUploaderProps {
  value: any[];
  onValueChange: (files: any[]) => void;
  error?: string;
}

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/gif"];

export function ImageUploader({ value: files = [], onValueChange, error }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(
    (selectedFiles: FileList | null) => {
      if (!selectedFiles) return;

      const newFiles = Array.from(selectedFiles)
        .filter((file) => ALLOWED_FILE_TYPES.includes(file.type))
        .map((file) =>
          Object.assign(file, {
            dataUrl: URL.createObjectURL(file),
          })
        );
      
      const fileInfos = newFiles.map(f => ({ name: f.name, size: f.size, type: f.type, dataUrl: f.dataUrl }));
      onValueChange([...files, ...fileInfos]);
    },
    [files, onValueChange]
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

  useEffect(() => {
    return () => {
      files.forEach((file: any) => URL.revokeObjectURL(file.dataUrl));
    };
  }, []); // Empty array ensures this runs only on mount and unmount

  return (
    <div>
      <div
        className={cn(
          "relative flex flex-col items-center justify-center w-full p-8 transition-colors duration-300 border-2 border-dashed rounded-lg cursor-pointer",
          isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-muted/50",
          error ? "border-destructive" : "",
          files.length > 0 && "p-4"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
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
          <div className="text-center space-y-2 text-muted-foreground">
            <div className="flex justify-center">
              <CloudUpload className="h-10 w-10" />
            </div>
            <p className="font-medium text-foreground">
              Drag & drop your images here
            </p>
            <p className="text-sm">or click to select files (PNG, JPG, GIF, WebP, HEIC)</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {files.map((file, index) => (
              <div key={index} className="relative group aspect-square">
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
            ))}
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
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
