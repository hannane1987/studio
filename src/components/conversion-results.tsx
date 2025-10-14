
"use client";

import Image from "next/image";
import { Download, FileImage } from "lucide-react";
import { type ConversionResult } from "@/lib/actions";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";

interface ConversionResultsProps {
  results: ConversionResult[];
}

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function ConversionResults({ results }: ConversionResultsProps) {
  const thumbnailPlaceholder = PlaceHolderImages.find(p => p.id === 'converted-thumbnail');

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {results.map((result, index) => (
        <Card key={index} className="overflow-hidden">
          <CardHeader className="p-0">
             <div className="aspect-video bg-muted flex items-center justify-center">
              {thumbnailPlaceholder ? (
                 <Image
                    src={thumbnailPlaceholder.imageUrl}
                    alt={thumbnailPlaceholder.description}
                    width={200}
                    height={112}
                    data-ai-hint={thumbnailPlaceholder.imageHint}
                    className="object-cover w-full h-full"
                  />
              ) : (
                <FileImage className="w-16 h-16 text-muted-foreground" />
              )}
             </div>
          </CardHeader>
          <CardContent className="p-4">
            <p className="font-medium text-sm truncate" title={result.fileName}>{result.fileName}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(result.size)}</p>
          </CardContent>
          <CardFooter className="p-4 pt-0">
            <Button asChild size="sm" className="w-full">
              <a href={result.downloadUrl} download={result.fileName}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </a>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
