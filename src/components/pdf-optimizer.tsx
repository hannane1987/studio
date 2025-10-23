
"use client";

import { useState, useEffect, useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Sparkles } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import type { FileWithInstructions } from "@/lib/types";

interface PdfOptimizerProps {
    sourceImages: FileWithInstructions[];
    initialSize: number;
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
    const workerRef = useRef<Worker | null>(null);

    const debouncedQuality = useDebounce(quality, 500);

    useEffect(() => {
        // Initialize the worker
        workerRef.current = new Worker(new URL('../workers/pdf-optimizer.worker.ts', import.meta.url));

        workerRef.current.onmessage = (event: MessageEvent) => {
            const { type, payload } = event.data;
            if (type === 'RESULT') {
                if (optimizedUrl) {
                    URL.revokeObjectURL(optimizedUrl);
                }
                const newUrl = URL.createObjectURL(payload.blob);
                setOptimizedUrl(newUrl);
                setOptimizedSize(payload.blob.size);
                setIsOptimizing(false);
            } else if (type === 'ERROR') {
                console.error("PDF optimization failed:", payload.error);
                setIsOptimizing(false);
            }
        };

        // Terminate worker on cleanup
        return () => {
            if (workerRef.current) {
                workerRef.current.terminate();
            }
            if (optimizedUrl) {
                URL.revokeObjectURL(optimizedUrl);
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (workerRef.current && sourceImages.length > 0) {
            setIsOptimizing(true);
            
            // We need to transfer the files as structured-cloneable objects
            const filesForWorker = sourceImages.map(f => ({
                file: f.file,
                objectUrl: f.objectUrl, // Pass URL for worker to fetch if needed
            }));

            workerRef.current.postMessage({
                files: filesForWorker,
                quality: debouncedQuality[0],
            });
        }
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
