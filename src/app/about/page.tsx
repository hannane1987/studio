
export default function AboutPage() {
    return (
        <div className="container relative py-12 md:py-20">
            <section className="mx-auto max-w-[980px] flex-col items-center text-center">
                <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    🧠 About Renameit
                </h1>
            </section>
            
            <section className="mx-auto mt-12 max-w-[800px] space-y-8 text-lg">
                <div>
                    <h2 className="text-2xl font-bold mb-4 font-headline">Who I Am</h2>
                    <p className="text-muted-foreground">
                        Hey, I’m Medoy — a developer and graphic designer based in France. I create modern, privacy-focused web tools and design clean, user-friendly interfaces that make technology simple and enjoyable to use. My work combines development, design, and a strong focus on user privacy and performance.
                    </p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-4 font-headline">Why I Built Renameit</h2>
                    <p className="text-muted-foreground">
                        Renameit was born from frustration. Most online image converters force users to upload files to external servers, risking privacy and slowing everything down. I wanted a better solution — fast, simple, and 100% private, where everything happens directly in your browser.
                    </p>
                    <p className="text-muted-foreground mt-4">
                        Renameit exists because I believe you should stay in control of your files and your data.
                    </p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-4 font-headline">My Philosophy</h2>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-4">
                            <span className="text-2xl">💡</span>
                            <div>
                                <h3 className="font-semibold">Transparency & Honesty</h3>
                                <p className="text-muted-foreground">No hidden uploads, no watermarks, no tracking.</p>
                            </div>
                        </li>
                        <li className="flex items-start gap-4">
                            <span className="text-2xl">🔒</span>
                            <div>
                                <h3 className="font-semibold">Privacy-First Design</h3>
                                <p className="text-muted-foreground">Your files never leave your device.</p>
                            </div>
                        </li>
                        <li className="flex items-start gap-4">
                            <span className="text-2xl">⚡</span>
                            <div>
                                <h3 className="font-semibold">Speed & Simplicity</h3>
                                <p className="text-muted-foreground">Instant conversion, no signup required.</p>
                            </div>
                        </li>
                        <li className="flex items-start gap-4">
                            <span className="text-2xl">🎨</span>
                            <div>
                                <h3 className="font-semibold">Design Matters</h3>
                                <p className="text-muted-foreground">Beautiful tools should also be functional.</p>
                            </div>
                        </li>

                        <li className="flex items-start gap-4">
                            <span className="text-2xl">🌍</span>
                            <div>
                                <h3 className="font-semibold">Accessibility for Everyone</h3>
                                <p className="text-muted-foreground">Free, lightweight, and open to all.</p>
                            </div>
                        </li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-4 font-headline">Project Values</h2>
                    <ul className="space-y-2 list-disc list-inside text-muted-foreground">
                        <li><span className="font-semibold text-foreground">Privacy</span> — Your files stay yours.</li>
                        <li><span className="font-semibold text-foreground">Simplicity</span> — Minimal clicks, maximum results.</li>
                        <li><span className="font-semibold text-foreground">Speed</span> — Instant conversions, no servers.</li>
                        <li><span className="font-semibold text-foreground">Respect</span> — No ads, no data selling.</li>
                        <li><span className="font-semibold text-foreground">Transparency</span> — Built for people, not corporations.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-4 font-headline">Open Source & Community</h2>
                    <p className="text-muted-foreground mb-4">
                        Renameit is built on open-source technologies. I plan to make more parts of the project public and open for collaboration soon. If you’d like to support or follow my work, find me here:
                    </p>
                    <div className="flex flex-wrap gap-4 font-medium">
                        <a href="#" className="text-primary hover:underline">GitHub</a> ·
                        <a href="#" className="text-primary hover:underline">Twitter</a> ·
                        <a href="https://www.linkedin.com/in/elmehdi-hannane-bb9a5541/?locale=en_US" className="text-primary hover:underline">LinkedIn</a> ·
                        <a href="https://buymeacoffee.com/midoy" className="text-primary hover:underline">Buy me a coffee ☕</a>
                    </div>
                </div>

                <div className="text-center pt-8">
                     <p className="text-muted-foreground">
                        Built with ❤️ by Medoy Labs — bringing you privacy-first image tools, from France to the world.
                    </p>
                </div>
            </section>
        </div>
    );
}
