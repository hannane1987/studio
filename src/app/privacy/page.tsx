
export default function PrivacyPage() {
    return (
        <div className="container relative py-12 md:py-20">
            <section className="mx-auto max-w-[800px] prose dark:prose-invert space-y-6">
                <h1 className="text-3xl font-bold font-headline">Privacy Policy</h1>
                
                <div>
                    <p className="text-muted-foreground">Effective date: 10/01/2025</p>
                    <p className="text-muted-foreground">Controller: [Medoy Labs], [Address, France, contact: info@renameit.tools]</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Overview</h2>
                    <p>Renameit processes images entirely in the user’s browser; files are not uploaded to servers and are not stored by us at any time. This policy explains what limited information is collected, why it is collected, how it is used, and the rights available to you.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">What we do not collect</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li>No copies of your images or converted outputs.</li>
                        <li>No content of files, filenames, or EXIF data transmitted to our servers.</li>
                        <li>No keystrokes or clipboard contents.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Information we may collect</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Anonymous identifiers:</strong> a randomized user ID for session management and conversion history if you opt in.</li>
                        <li><strong>Usage events:</strong> timestamps, selected output format, quality level, conversion success or error codes, and basic device/browser diagnostics.</li>
                        <li><strong>Authentication data:</strong> if you sign in (anonymous or email), we receive the auth identifier and account state.</li>
                        <li><strong>Payments (future pro tier):</strong> transaction metadata from a payment processor, never full card details.</li>
                        <li><strong>Consent signals:</strong> your choices for cookies, analytics, and ads when applicable.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">How and why we use data</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Provide and improve the service:</strong> measure reliability, fix bugs, protect against abuse.</li>
                        <li><strong>Account features:</strong> show your conversion history across sessions when signed in.</li>
                        <li><strong>Legal compliance and security:</strong> detect misuse, comply with lawful requests.</li>
                        <li><strong>Monetization (future):</strong> serve ads or subscriptions only after consent where required.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Legal bases (GDPR)</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Consent:</strong> analytics, cookies, ads, and optional email sign‑in.</li>
                        <li><strong>Contract:</strong> deliver the conversion service you request.</li>
                        <li><strong>Legitimate interests:</strong> security, fraud prevention, and essential diagnostics that do not override your rights.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Cookies and local storage</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Essential:</strong> store UI preferences, queued files in memory, and your consent choices.</li>
                        <li><strong>Analytics/ads (optional):</strong> set only after opt‑in and can be changed at any time via the “Privacy Settings” link in the footer.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Data retention</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Anonymous usage logs:</strong> retained for up to [90 days] for reliability and abuse prevention.</li>
                        <li><strong>Account data:</strong> retained while your account is active; delete on request or after [12 months] of inactivity.</li>
                        <li><strong>Payment records (future):</strong> retained as required by tax and accounting laws.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Sharing and subprocessors</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Infrastructure and auth:</strong> Firebase services for authentication, database, and hosting.</li>
                        <li><strong>Analytics (optional):</strong> privacy‑respecting analytics or Google Analytics with IP anonymization enabled.</li>
                        <li><strong>Payments (future):</strong> Stripe or equivalent for transactions.</li>
                    </ul>
                    <p className="mt-2">We do not sell or share personal information for cross‑context behavioral advertising.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">International transfers</h2>
                    <p>Service data may be processed in the regions where our providers operate. When transferring outside the EU/EEA, appropriate safeguards such as Standard Contractual Clauses are applied. You can request the current data‑hosting region by contacting us.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Security</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li>End‑to‑end TLS for all network requests.</li>
                        <li>Files processed in browser memory only; no server upload pipeline exists.</li>
                        <li>Principle of least privilege for service accounts and database rules.</li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Your rights</h2>
                    <ul className="list-disc list-inside space-y-2">
                        <li>Access, rectification, deletion, restriction, and portability of personal data.</li>
                        <li>Withdraw consent at any time for optional processing.</li>
                        <li>Object to processing based on legitimate interests.</li>
                        <li>EU/EEA residents: complain to your local supervisory authority.</li>
                    </ul>
                    <p className="mt-2">Request actions by emailing info@renameit.tools from the address associated with your account.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Children’s privacy</h2>
                    <p>The service is not directed to children under 13 (or the age of digital consent in your country). Accounts identified as belonging to minors are restricted from optional tracking and ads.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Third‑party links</h2>
                    <p>External sites linked from Renameit have their own policies; review them separately.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Changes to this policy</h2>
                    <p>Material changes will be announced on this page and, when appropriate, via in‑app notice. Continued use after the effective date constitutes acceptance of the updated policy.</p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline">Contact</h2>
                    <p>For privacy questions, data requests, or complaints, contact: [Medoy Labs], [Address], [info@renameit.tools]. If required, an EU representative or Data Protection Officer contact will be provided upon request.</p>
                </div>
            </section>
        </div>
    );
}
