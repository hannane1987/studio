
"use client";

import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Download } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { performImageToPdfConversion } from "./conversion-form";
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
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [optimizedSize, setOptimizedSize] = useState<number | null>(null);
    const [optimizedUrl, setOptimizedUrl] = useState<string | null>(null);

    const debouncedQuality = useDebounce(quality, 500);

    useEffect(() => {
        // Function to revoke the old URL to prevent memory leaks
        let urlToRevoke: string | null = null;

        const optimize = async () => {
            setIsOptimizing(true);
            try {
                const optimizedBlob = await performImageToPdfConversion(sourceImages, debouncedQuality[0]);
                
                // If there's an existing optimized URL, revoke it before creating a new one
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

        // Cleanup function for when the component unmounts
        return () => {
            if (optimizedUrl) {
                URL.revokeObjectURL(optimizedUrl);
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedQuality, sourceImages]);


    return (
        <div className="mt-4 p-4 border-t space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <Label htmlFor="pdf-quality" className="text-sm font-medium">PDF Compression Level</Label>
                    <span className="font-medium text-muted-foreground text-sm">{quality[0]}%</span>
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
            
            <div className="h-10 flex items-center justify-center">
                {isOptimizing ? (
                    <div className="flex items-center text-sm text-muted-foreground">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Estimating size...
                    </div>
                ) : optimizedSize !== null && optimizedUrl ? (
                    <div className="w-full flex items-center justify-between text-sm">
                       <div>
                         <span className="text-muted-foreground">Estimated Size: </span>
                         <span className="font-semibold text-foreground">{formatBytes(optimizedSize)}</span>
                       </div>
                       <Button asChild size="sm" variant="secondary">
                            <a href={optimizedUrl} download="optimized-images.pdf">
                                <Download className="mr-2 h-4 w-4" />
                                Download Optimized
                            </a>
                        </Button>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
