
"use client";

import Image from "next/image";
import { Download, FileImage, Archive } from "lucide-react";
import { type ConversionResult } from "@/lib/actions";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface ConversionResultsProps {
  results: ConversionResult[];
}

function formatBytes(bytes: number, decimals = 2) {
  if (bytes <= 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

async function downloadAsZip(results: ConversionResult[]) {
  const zip = new JSZip();
  
  // Await all blobs to be fetched and added to the zip
  await Promise.all(results.map(async (result) => {
    try {
      const response = await fetch(result.downloadUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${result.fileName}`);
      }
      const blob = await response.blob();
      zip.file(result.fileName, blob);
    } catch (error) {
      console.error(`Error adding file ${result.fileName} to zip:`, error);
    }
  }));

  // Generate and download the zip file
  zip.generateAsync({ type: "blob" }).then((content) => {
    saveAs(content, "converted-images.zip");
  });
}

export function ConversionResults({ results }: ConversionResultsProps) {
  
  const handleDownloadAll = () => {
    downloadAsZip(results);
  };

  return (
    <div className="space-y-6">
      {results.length > 1 && (
          <div className="flex justify-center">
              <Button onClick={handleDownloadAll} variant="secondary">
                  <Archive className="mr-2 h-4 w-4" />
                  Download all as ZIP
              </Button>
          </div>
      )}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((result, index) => (
          <Card key={index} className="overflow-hidden">
            <CardHeader className="p-0">
              <div className="aspect-video bg-muted flex items-center justify-center">
                  <Image
                      src={result.thumbnailUrl}
                      alt={`Preview of ${result.fileName}`}
                      width={400}
                      height={225}
                      className="object-cover w-full h-full"
                    />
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
    </div>
  );
}
