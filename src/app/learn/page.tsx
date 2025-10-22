
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle } from "lucide-react";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Image Formats Explained (JPEG, PNG, WebP, AVIF)',
  description: 'An expert guide to understanding image file formats. Learn the difference between JPEG, PNG, WebP, AVIF, and GIF to choose the best one for your needs.',
  keywords: ['image formats explained', 'jpeg vs png', 'webp guide', 'avif format', 'image optimization', 'file formats'],
   openGraph: {
    title: 'Image Format Deep Dive | RenameIT',
    description: 'Learn when to use JPEG, PNG, WebP, or AVIF for the best quality and performance.',
  },
};

const formatDetails = [
    {
        name: "JPEG",
        fullName: "Joint Photographic Experts Group",
        bestFor: "Photographs, complex images with gradients, web graphics.",
        pros: [
            "Excellent for lossy compression, resulting in small file sizes.",
            "Supports millions of colors (24-bit).",
            "Universally supported by all browsers, devices, and software."
        ],
        cons: [
            "Does not support transparency.",
            "Lossy compression means quality degrades with each save.",
            "Not ideal for images with sharp lines or text, as it can create artifacts."
        ]
    },
    {
        name: "PNG",
        fullName: "Portable Network Graphics",
        bestFor: "Logos, icons, illustrations, and images requiring transparency.",
        pros: [
            "Supports lossless compression, preserving all image detail.",
            "Excellent for images with sharp lines, text, and flat colors.",
            "Full support for alpha channel transparency."
        ],
        cons: [
            "File sizes are significantly larger than JPEG for photographs.",
            "Not ideal for very large images due to file size."
        ]
    },
    {
        name: "WebP",
        fullName: "Web Picture Format",
        bestFor: "A modern, versatile replacement for both JPEG and PNG on the web.",
        pros: [
            "Offers both lossy and lossless compression, often with better results than older formats.",
            "Lossy WebP files are typically 25-34% smaller than comparable JPEGs.",
            "Supports transparency and animation.",
            "Excellent browser support in modern browsers."
        ],
        cons: [
            "Not all older browsers or software support it natively.",
            "Slightly more computationally intensive to encode/decode than JPEG."
        ]
    },
    {
        name: "AVIF",
        fullName: "AV1 Image File Format",
        bestFor: "Next-generation web images where maximum compression is critical.",
        pros: [
            "The most efficient format, offering the best compression-to-quality ratio.",
            "Can achieve ~50% smaller file sizes than JPEG at similar quality.",
            "Supports high bit depth, HDR, and transparency."
        ],
        cons: [
            "Browser support is good but not yet as universal as WebP.",
            "Encoding can be slow, making it better for static assets than dynamic generation.",
        ]
    },
    {
        name: "GIF",
        fullName: "Graphics Interchange Format",
        bestFor: "Simple, short animations and graphics with very few colors.",
        pros: [
            "The standard for simple, looping animations on the web.",
            "Supports basic transparency (1-bit, not alpha).",
            "Lossless for its limited color palette."
        ],
        cons: [
            "Limited to only 256 colors, making it unsuitable for photos.",
            "Very inefficient file sizes for animations compared to modern video formats.",
            "Replaced by PNG for static images and by video/CSS for complex animations."
        ]
    }
];

export default function LearnPage() {
    return (
        <div className="container relative py-12 md:py-20">
            <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 text-center">
                <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    Image Format Deep Dive
                </h1>
                <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
                    Everything you need to know about choosing the right image format for quality, performance, and compatibility.
                </p>
            </section>
            
            <section className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
                {formatDetails.map((format) => (
                    <Card key={format.name}>
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold font-headline">{format.name}</CardTitle>
                            <p className="text-sm text-muted-foreground">{format.fullName}</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold mb-2">Best For:</h3>
                                <p className="text-sm text-muted-foreground">{format.bestFor}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Pros:</h3>
                                <ul className="space-y-2">
                                    {format.pros.map((pro, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm">
                                            <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-green-500" />
                                            <span>{pro}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                             <div>
                                <h3 className="font-semibold mb-2">Cons:</h3>
                                <ul className="space-y-2">
                                    {format.cons.map((con, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm">
                                            <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
                                            <span>{con}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </section>
        </div>
    );
}
