import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { FeedbackProvider } from '@/hooks/use-feedback';
import { FeedbackModal } from '@/components/feedback-modal';

const siteUrl = 'https://www.renameit.tools';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'RenameIT - Private Online Image & PDF Converter',
    template: '%s | RenameIT',
  },
  description: 'Instantly convert images and PDFs online. Supports JPEG, PNG, WebP, HEIC, PDF to Image, and more. 100% private, client-side conversions with AI-powered editing.',
  keywords: ['image converter', 'pdf converter', 'file converter', 'jpeg to png', 'heic to jpeg', 'pdf to jpg', 'webp converter', 'ai image editor', 'online converter', 'private image converter'],
  openGraph: {
    title: 'RenameIT - Private Online Image & PDF Converter',
    description: 'Fast, secure, and private file conversions directly in your browser. No uploads required.',
    url: siteUrl,
    siteName: 'RenameIT',
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  twitter: {
    title: 'RenameIT',
    card: 'summary_large_image',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  'name': 'RenameIT',
  'url': siteUrl,
  'potentialAction': {
    '@type': 'SearchAction',
    'target': `${siteUrl}/?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  }
};

const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'RenameIT Image Converter',
    'operatingSystem': 'WEB',
    'applicationCategory': 'MultimediaApplication',
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': '4.8',
      'ratingCount': '250'
    },
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'A privacy-first online tool for converting image and PDF files. Supports JPEG, PNG, WebP, HEIC, and more with client-side processing and AI-powered instructions.',
    'url': siteUrl
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="google-adsense-account" content="ca-pub-5084643781522832" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&family=Poppins:wght@300;400;500;700&display=swap" rel="stylesheet" />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5084643781522832"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
         <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
            <FeedbackProvider>
              <div className="relative flex min-h-screen flex-col">
                <SiteHeader />
                <main className="flex-1">
                  {children}
                </main>
                <SiteFooter />
              </div>
              <FeedbackModal />
            </FeedbackProvider>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
