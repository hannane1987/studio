
"use client";

import Image from "next/image";
import { Download, Archive, RefreshCw, FileText, Loader2, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ConversionResult, FileWithInstructions } from "@/lib/types";
import { Badge } from "./ui/badge";
import { useState } from "react";
import { performImageToPdfConversion } from "./conversion-form";

interface ConversionResultsProps {
  results: ConversionResult[];
  onReset: () => void;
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
      const response = await fetch(result.convertedUrl);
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

function ResultCard({ result }: { result: ConversionResult }) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedResult, setOptimizedResult] = useState<ConversionResult | null>(null);

  const canOptimize = result.outputFormat === 'PDF' && result.sourceImages && result.sourceImages.length > 0;

  const handleOptimizePdf = async () => {
    if (!canOptimize) return;
    setIsOptimizing(true);
    try {
      const optimizedBlob = await performImageToPdfConversion(result.sourceImages!, 70); // Re-gen with 70% quality
      const newResult: ConversionResult = {
        ...result,
        convertedSize: optimizedBlob.size,
        convertedUrl: URL.createObjectURL(optimizedBlob),
      };
      setOptimizedResult(newResult);
    } catch (error) {
      console.error("PDF optimization failed:", error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const finalResult = optimizedResult || result;

  return (
      <Card className="overflow-hidden">
        <CardContent className="p-4 grid grid-cols-1 gap-4 items-center">
          <div className="flex items-center gap-4">
            {/* Original Item Column */}
            <div className="space-y-2 w-1/2">
              <p className="text-sm font-medium text-center text-muted-foreground">
                {result.outputFormat === 'PDF' ? 'Source Images' : 'Original'}
              </p>
              <div className="aspect-video bg-muted rounded-md flex items-center justify-center overflow-hidden border">
                  {result.sourceType === 'pdf' ? (
                     <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <FileText className="h-10 w-10" />
                          <span className="text-xs font-medium">Page {result.originalPage} of PDF</span>
                     </div>
                  ) : result.originalUrl ? (
                    <Image
                      src={result.originalUrl}
                      alt={`Preview of original file`}
                      width={400}
                      height={225}
                      className="object-contain w-full h-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <FileText className="h-10 w-10" />
                    </div>
                  )}
              </div>
               {result.sourceType !== 'pdf' && result.originalSize && (
                 <p className="text-xs text-muted-foreground text-center">{formatBytes(result.originalSize)}</p>
               )}
               {result.outputFormat === 'PDF' && (
                  <p className="text-xs text-muted-foreground text-center">{result.sourceImages?.length} images combined</p>
               )}
            </div>

            {/* Converted Item Column */}
            <div className="space-y-2 w-1/2">
               <p className="text-sm font-medium text-center text-muted-foreground">{optimizedResult ? 'Optimized' : 'Converted'}</p>
              <div className="relative aspect-video bg-muted rounded-md flex items-center justify-center overflow-hidden border">
                  {finalResult.outputFormat === 'PDF' ? (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <FileText className="h-10 w-10" />
                      </div>
                  ) : (
                      <Image
                          src={finalResult.convertedUrl}
                          alt={`Preview of ${finalResult.fileName}`}
                          width={400}
                          height={225}
                          className="object-contain w-full h-full"
                      />
                  )}
                  <Badge variant="default" className="absolute top-2 right-2">{finalResult.outputFormat}</Badge>
              </div>
               <div className="flex justify-between items-center text-xs text-muted-foreground px-1">
                 <span className="font-semibold text-foreground">{formatBytes(finalResult.convertedSize)}</span>
                 <Button asChild size="sm" variant="ghost" className="h-auto px-2 py-1">
                    <a href={finalResult.convertedUrl} download={finalResult.fileName}>
                      <Download className="mr-1.5 h-3 w-3" />
                      Download
                    </a>
                  </Button>
               </div>
               {canOptimize && (
                  <div className="text-center pt-1">
                    {isOptimizing ? (
                        <Button variant="outline" size="sm" disabled className="w-full">
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                           Optimizing...
                        </Button>
                    ) : !optimizedResult ? (
                        <Button onClick={handleOptimizePdf} variant="outline" size="sm" className="w-full">
                          <Sparkles className="mr-2 h-4 w-4" />
                          Optimize PDF
                        </Button>
                    ) : null }
                  </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>
  )
}

export function ConversionResults({ results, onReset }: ConversionResultsProps) {
  
  const handleDownloadAll = () => {
    downloadAsZip(results);
  };

  const isSinglePdfResult = results.length === 1 && results[0].outputFormat === 'PDF';

  return (
    <div className="space-y-6">
        <div className="flex justify-center gap-4">
            {results.length > 1 && !isSinglePdfResult && (
                <Button onClick={handleDownloadAll} variant="secondary">
                    <Archive className="mr-2 h-4 w-4" />
                    Download all as ZIP
                </Button>
            )}
             <Button onClick={onReset}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Convert More
              </Button>
        </div>
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {results.map((result, index) => (
          <ResultCard key={index} result={result} />
        ))}
      </div>
    </div>
  );
}
