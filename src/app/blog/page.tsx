export default function BlogPage() {
    return (
        <div className="container relative">
            <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 py-8 md:py-12 md:pb-8 lg:py-24 lg:pb-20">
                <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    Our Blog
                </h1>
                <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
                    News, updates, and tips from the Renameit team.
                </p>
            </section>
            <section className="mx-auto max-w-[800px]">
                <div className="space-y-8">
                    <article className="border-b pb-4">
                        <h2 className="text-2xl font-bold mb-2">The Importance of Client-Side Processing</h2>
                        <p className="text-muted-foreground mb-2">October 26, 2023</p>
                        <p>
                            In this post, we dive deep into why processing files directly in the browser is a game-changer for privacy and performance. Learn about the technologies that make it possible.
                        </p>
                    </article>
                    <article className="border-b pb-4">
                        <h2 className="text-2xl font-bold mb-2">A Guide to Modern Image Formats: WebP and AVIF</h2>
                        <p className="text-muted-foreground mb-2">October 15, 2023</p>
                        <p>
                            JPEG and PNG are great, but modern formats like WebP and AVIF offer superior compression and quality. Discover the pros and cons of each and when you should use them.
                        </p>
                    </article>
                </div>
            </section>
        </div>
    );
}
