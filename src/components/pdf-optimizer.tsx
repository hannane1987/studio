
"use client";

import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Sparkles } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import type { FileWithInstructions } from "@/lib/types";
import { jsPDF } from "jspdf";

interface PdfOptimizerProps {
    sourceImages: FileWithInstructions[];
    initialSize: number;
}

async function performImageToPdfConversion(files: FileWithInstructions[], quality: number = 100): Promise<Blob> {
    const doc = new jsPDF();
    const jpegQuality = quality / 100;
    
    for (let i = 0; i < files.length; i++) {
        const fileInfo = files[i];
        if (i > 0) {
            doc.addPage();
        }
        
        const img = new Image();
        const objectUrl = fileInfo.objectUrl;
        img.src = objectUrl;
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');
        ctx.drawImage(img, 0, 0);

        const jpegDataUrl = canvas.toDataURL('image/jpeg', jpegQuality);

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageAspectRatio = pageWidth / pageHeight;
        const imageAspectRatio = img.width / img.height;

        let imgWidth, imgHeight;

        if (imageAspectRatio > pageAspectRatio) {
            imgWidth = pageWidth;
            imgHeight = pageWidth / imageAspectRatio;
        } else {
            imgHeight = pageHeight;
            imgWidth = pageHeight * imageAspectRatio;
        }
        
        const x = (pageWidth - imgWidth) / 2;
        const y = (pageHeight - imgHeight) / 2;

        doc.addImage(jpegDataUrl, 'JPEG', x, y, imgWidth, imgHeight, undefined, 'FAST');
    }
    
    return doc.output('blob');
}


function formatBytes(bytes: number, decimals = 2) {
    if (bytes <= 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function PdfOptimizer({ sourceImages, initialSize }: PdfOptimizerProps) {
    const [quality, setQuality] = useState([80]);
    const [isOptimizing, setIsOptimizing] = useState(true);
    const [optimizedSize, setOptimizedSize] = useState<number | null>(initialSize);
    const [optimizedUrl, setOptimizedUrl] = useState<string | null>(null);

    const debouncedQuality = useDebounce(quality, 500);

    useEffect(() => {
        let urlToRevoke: string | null = null;

        const optimize = async () => {
            if (!sourceImages || sourceImages.length === 0) return;
            
            setIsOptimizing(true);
            try {
                const optimizedBlob = await performImageToPdfConversion(sourceImages, debouncedQuality[0]);
                
                if (optimizedUrl) {
                    urlToRevoke = optimizedUrl;
                }
                
                const newUrl = URL.createObjectURL(optimizedBlob);
                setOptimizedSize(optimizedBlob.size);
                setOptimizedUrl(newUrl);

            } catch (error) {
                console.error("PDF optimization failed:", error);
                setOptimizedSize(null);
                setOptimizedUrl(null);
            } finally {
                setIsOptimizing(false);
                 if (urlToRevoke) {
                    URL.revokeObjectURL(urlToRevoke);
                }
            }
        };

        optimize();

        return () => {
            if (optimizedUrl && !urlToRevoke) {
                URL.revokeObjectURL(optimizedUrl);
            }
        };
    // The dependency array is critical. It ensures this effect re-runs whenever the quality changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedQuality, sourceImages]);


    return (
        <div className="mt-4 p-4 border-t bg-muted/50 rounded-b-md space-y-4">
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <Label htmlFor="pdf-quality" className="text-base font-medium">
                        PDF Compression Level
                    </Label>
                    <span className="font-semibold text-foreground/90 text-base">{quality[0]}%</span>
                </div>
                 <Slider
                    id="pdf-quality"
                    min={0}
                    max={100}
                    step={1}
                    value={quality}
                    onValueChange={setQuality}
                />
            </div>
            
            <div className="flex flex-col items-center justify-center gap-4 pt-2">
                <div className="h-6 flex items-center text-sm">
                     {isOptimizing ? (
                        <div className="flex items-center text-muted-foreground">
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Calculating size...
                        </div>
                    ) : optimizedSize !== null ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                             <Sparkles className="h-4 w-4 text-primary/80" />
                            <span>Estimated Size:</span>
                            <span className="font-semibold text-foreground">{formatBytes(optimizedSize)}</span>
                        </div>
                    ) : (
                        <div className="h-6" /> // Placeholder to prevent layout shift
                    )}
                </div>

                <Button 
                    asChild 
                    size="lg" 
                    className="w-full"
                    disabled={isOptimizing || !optimizedUrl}
                >
                    {optimizedUrl ? (
                        <a href={optimizedUrl} download="optimized-images.pdf">
                            <Download className="mr-2 h-5 w-5" />
                            Download Optimized PDF
                        </a>
                    ) : (
                        <span>
                            <Download className="mr-2 h-5 w-5" />
                            Download Optimized PDF
                        </span>
                    )}
                </Button>
            </div>
        </div>
    );
}
