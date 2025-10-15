import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy } from "lucide-react";

const prompts = [
    {
        title: "Convert to a high-quality WebP",
        prompt: "convert to webp and set quality to 90",
    },
    {
        title: "Create a small thumbnail",
        prompt: "resize to 200px wide and convert to jpeg with quality 75",
    },
    {
        title: "Make it a transparent PNG",
        prompt: "convert to png",
    },
    {
        title: "Generate a modern AVIF file",
        prompt: "format avif quality 80",
    }
]

export default function PromptsPage() {
    return (
        <div className="container relative">
            <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 py-8 md:py-12 md:pb-8 lg:py-24 lg:pb-20">
                <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    AI Prompt Library
                </h1>
                <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
                    Use natural language to get the perfect conversion. Here are some examples to get you started.
                </p>
            </section>
            <section className="mx-auto max-w-4xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {prompts.map((item) => (
                         <Card key={item.title}>
                            <CardHeader>
                                <CardTitle className="text-xl">{item.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between gap-4 p-3 bg-muted rounded-md">
                                    <code className="text-sm text-muted-foreground">{item.prompt}</code>
                                    <button onClick={() => navigator.clipboard.writeText(item.prompt)} className="text-muted-foreground hover:text-foreground">
                                        <Copy className="h-4 w-4" />
                                    </button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>
        </div>
    );
}
