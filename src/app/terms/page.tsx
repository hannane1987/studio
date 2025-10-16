
export default function TermsPage() {
    return (
        <div className="container relative py-12 md:py-20">
            <section className="mx-auto max-w-[800px] prose dark:prose-invert space-y-6">
                <h1 className="text-3xl font-bold font-headline">Terms of Service</h1>

                <div>
                    <p className="text-muted-foreground">Effective date: 10/01/2025</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">1. Acceptance of Terms</h2>
                    <p>By accessing and using RenameIT ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by these terms, please do not use the Service.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">2. Service Description</h2>
                    <p>RenameIT provides a free, in-browser image conversion tool. All processing is performed on the client-side, meaning your files are never uploaded to our servers. The Service is provided "as is" without warranties of any kind.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">3. User Conduct</h2>
                    <p>You agree to use the Service only for lawful purposes. You are prohibited from using the Service to convert any material that is illegal, defamatory, or infringes on the intellectual property rights of others.</p>
                </div>
                
                <div>
                    <h2 className="text-2xl font-bold font-headline">4. No Warranty</h2>
                    <p>The Service is provided without warranty of any kind, express or implied. We do not guarantee that the Service will be error-free, uninterrupted, or that it will meet your specific requirements. You use the Service at your own risk.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">5. Limitation of Liability</h2>
                    <p>In no event shall Medoy Labs be liable for any direct, indirect, incidental, special, or consequential damages resulting from the use or inability to use the Service.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">6. Intellectual Property</h2>
                    <p>The branding, design, and source code of the Service are the property of Medoy Labs and are protected by copyright and other intellectual property laws. You may not copy, modify, or distribute any part of the Service without our prior written consent.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">7. Privacy</h2>
                    <p>Your privacy is important to us. Please review our <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a> to understand how we handle information in relation to the Service.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">8. Changes to Terms</h2>
                    <p>We reserve the right to modify these terms at any time. We will notify users of any changes by updating the effective date on this page. Your continued use of the Service after such changes constitutes your acceptance of the new terms.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">9. Governing Law</h2>
                    <p>This agreement shall be governed by the laws of France, without regard to its conflict of law provisions.</p>
                </div>
                 <div>
                    <h2 className="text-2xl font-bold font-headline">Contact</h2>
                    <p>If you have any questions about these Terms, please contact us at info@renameit.tools.</p>
                </div>
            </section>
        </div>
    );
}
