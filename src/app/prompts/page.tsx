
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy, Wand2 } from "lucide-react";
import Link from "next/link";
import type { Metadata } from 'next';

// export const metadata: Metadata = {
//   title: 'AI Image Prompt Library for Creative Conversions',
//   description: 'Explore a library of creative AI prompts for image editing and conversion. Use natural language to apply styles, resize, and manipulate your images instantly.',
//   keywords: ['ai image prompts', 'creative ai prompts', 'image generation prompts', 'ai image editing', 'natural language image editing'],
//   openGraph: {
//     title: 'AI Image Prompt Library | RenameIT',
//     description: 'Discover powerful AI prompts to transform your images with simple text commands.',
//   },
// };

const promptCategories = [
    {
        category: "Basic Adjustments",
        description: "Control the fundamentals: size, quality, and format.",
        prompts: [
            {
                title: "Convert to a high-quality WebP",
                prompt: "convert to webp and set quality to 90",
            },
            {
                title: "Create a small JPEG thumbnail",
                prompt: "resize to 200px wide and convert to jpeg with quality 75",
            },
            {
                title: "Make it a transparent PNG",
                prompt: "convert to png",
                
            },
            {
                title: "Generate a modern AVIF file",
                prompt: "format avif quality 80",
            },
            {
                title: "Target a specific file size",
                prompt: "compress to jpeg and target file size of 50kb",
            }
        ]
    },
    {
        category: "Creative Styles",
        description: "Apply artistic effects and color transformations.",
        prompts: [
            {
                title: "Classic Black and White",
                prompt: "make it black and white",
            },
            {
                title: "Vintage Sepia Tone",
                prompt: "apply a sepia filter",
            },
            {
                title: "Increase Saturation",
                prompt: "increase saturation by 30%",
            },
            {
                title: "Pixel Art Effect",
                prompt: "pixelate the image with a block size of 10",
            }
        ]
    },
    {
        category: "Image Manipulation",
        description: "More advanced edits like changing the background or adding elements.",
        prompts: [
            {
                title: "Make Background Transparent",
                prompt: "remove the background and make it transparent",
            },
            {
                title: "Add a Simple Border",
                prompt: "add a 10px solid black border",
            },
            {
                title: "Blur the Background",
                prompt: "blur the background to create a portrait effect",
            },
            {
                title: "Add a Vignette",
                prompt: "add a subtle dark vignette effect around the edges",
            }
        ]
    }
];

export default function PromptsPage() {
    const { toast } = useToast();

    const handleCopy = (promptText: string) => {
        navigator.clipboard.writeText(promptText);
        toast({
            title: "Prompt Copied!",
            description: "The AI instruction has been copied to your clipboard.",
        });
    };

    return (
        <div className="container relative py-12 md:py-20">
            <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 text-center">
                <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    AI Prompt Library
                </h1>
                <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
                    Unleash your creativity. Use natural language to get the perfect conversion and apply powerful edits instantly.
                </p>
            </section>
            
            <section className="mx-auto max-w-5xl mt-12 space-y-12">
                {promptCategories.map((category) => (
                    <div key={category.category}>
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold font-headline">{category.category}</h2>
                            <p className="text-muted-foreground">{category.description}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {category.prompts.map((item) => (
                                <Card key={item.title} className="flex flex-col">
                                    <CardHeader>
                                        <CardTitle className="text-lg">{item.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex-grow flex flex-col justify-between">
                                        <div className="flex items-center justify-between gap-4 p-3 bg-muted rounded-md">
                                            <code className="text-sm text-muted-foreground">{item.prompt}</code>
                                            <Button variant="ghost" size="icon" onClick={() => handleCopy(item.prompt)} className="text-muted-foreground hover:text-foreground h-8 w-8">
                                                <Copy className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </section>

            <section className="text-center mt-20 py-12 bg-muted/50 rounded-lg">
                 <Wand2 className="h-12 w-12 mx-auto text-primary mb-4" />
                 <h2 className="text-2xl font-bold font-headline">Ready to Try It Out?</h2>
                 <p className="text-muted-foreground mt-2 mb-6">Copy any prompt and paste it into the instruction box on the main page.</p>
                 <Button asChild size="lg">
                    <Link href="/">Go to Converter</Link>
                 </Button>
                 <p className="text-xs text-muted-foreground mt-8">Have a great prompt? We plan to allow user submissions in the future!</p>
            </section>
        </div>
    );
}
