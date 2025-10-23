
"use client";

import Image from "next/image";
import { Download, Archive, RefreshCw, FileText } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ConversionResult } from "@/lib/types";
import { Badge } from "./ui/badge";
import { PdfOptimizer } from "./pdf-optimizer";
import { cn } from "@/lib/utils";
import { ProUpsellBanner } from "./pro-upsell-banner";
import { useState } from "react";
import { ProBetaModal } from "./pro-beta-modal";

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
  const canOptimize = result.outputFormat === 'PDF' && result.sourceImages && result.sourceImages.length > 0;

  const handleDownload = () => {
    saveAs(result.convertedUrl, result.fileName);
  };

  return (
      <Card className="overflow-hidden">
        <CardContent className="p-4 grid grid-cols-1 gap-4 items-center">
          <div className="flex items-center gap-4">
            {/* Original Item Column */}
            <div className="space-y-2 w-1/2">
              <p className="text-sm font-medium text-center text-muted-foreground">
                {result.outputFormat === 'PDF' ? 'Source' : 'Original'}
              </p>
              <div className="aspect-video bg-muted rounded-md flex items-center justify-center overflow-hidden border">
                  {result.sourceType === 'pdf' ? (
                     <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <FileText className="h-10 w-10" />
                          <span className="text-xs font-medium">{result.originalPage ? `Page ${result.originalPage} of PDF` : 'PDF Document'}</span>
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
               {result.originalSize && (
                 <p className="text-xs text-muted-foreground text-center">{formatBytes(result.originalSize)}</p>
               )}
               {result.outputFormat === 'PDF' && result.sourceType === 'image' && (
                  <p className="text-xs text-muted-foreground text-center">{result.sourceImages?.length} images combined</p>
               )}
            </div>

            {/* Converted Item Column */}
            <div className="space-y-2 w-1/2">
               <p className="text-sm font-medium text-center text-muted-foreground">Converted</p>
              <div className="relative aspect-video bg-muted rounded-md flex items-center justify-center overflow-hidden border">
                  {result.outputFormat === 'PDF' ? (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <FileText className="h-10 w-10" />
                      </div>
                  ) : (
                      <Image
                          src={result.convertedUrl}
                          alt={`Preview of ${result.fileName}`}
                          width={400}
                          height={225}
                          className="object-contain w-full h-full"
                      />
                  )}
                  <Badge variant="default" className="absolute top-2 right-2">{result.outputFormat}</Badge>
              </div>
               <div className="flex justify-between items-center text-xs text-muted-foreground px-1">
                 <span className="font-semibold text-foreground">{formatBytes(result.convertedSize)}</span>
                 <Button onClick={handleDownload} size="sm" variant="ghost" className="h-auto px-2 py-1">
                    <Download className="mr-1.5 h-3 w-3" />
                    Download
                  </Button>
               </div>
            </div>
          </div>
          {canOptimize && (
            <PdfOptimizer sourceImages={result.sourceImages!} initialSize={result.convertedSize} />
          )}
        </CardContent>
      </Card>
  )
}

export function ConversionResults({ results, onReset }: ConversionResultsProps) {
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  const handleDownloadAll = () => {
    downloadAsZip(results);
  };

  const isSinglePdfResult = results.length === 1 && results[0].outputFormat === 'PDF';
  const showUpsell = results.some(r => r.sourceType === 'psd' || r.sourceType === 'dxf');


  return (
    <div className="space-y-6">
        {showUpsell && <ProUpsellBanner onLearnMore={() => setIsProModalOpen(true)} />}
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
      <div className={cn(
        "grid gap-6",
        results.length === 1 ? "grid-cols-1 max-w-md mx-auto" : "grid-cols-1 md:grid-cols-2"
      )}>
        {results.map((result, index) => (
          <ResultCard key={index} result={result} />
        ))}
      </div>
      <ProBetaModal isOpen={isProModalOpen} onClose={() => setIsProModalOpen(false)} />
    </div>
  );
}
