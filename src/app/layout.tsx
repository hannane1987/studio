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
    default: 'RenameIT - Free Online Image & PDF Converter',
    template: '%s | RenameIT',
  },
  description: 'Instantly convert images and PDFs online. Supports JPEG, PNG, WebP, HEIC, PDF to Image, and more. 100% private, client-side conversions with AI-powered editing.',
  keywords: ['image converter', 'pdf converter', 'file converter', 'jpeg to png', 'heic to jpeg', 'pdf to jpg', 'webp converter', 'ai image editor', 'online converter', 'private image converter'],
  openGraph: {
    title: 'RenameIT - Free Online Image & PDF Converter',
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
    'name': 'RenameIT Image & PDF Converter',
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
    'description': 'A privacy-first online tool for converting image and PDF files. Supports JPEG, PNG, WebP, HEIC, PDF to Image, and more with client-side processing and AI-powered instructions.',
    'url': siteUrl
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  'mainEntity': [
    {
      '@type': 'Question',
      'name': "What's 'Pro (Beta)'?",
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': "Pro (Beta) is a preview of our upcoming powerful, server-side conversion engine for professionals. It’s designed for large files and complex formats that can't be handled in the browser. Pricing will always be shown upfront with a guaranteed quote before you commit to a job."
      }
    },
    {
      '@type': 'Question',
      'name': 'Do you support large PSDs or CMYK/16-bit?',
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': "Today’s free tools run client-side and work best with RGB, 8-bit PSDs under ~100 MB. Pro (Beta) will add server-side rendering for large, layer-heavy, CMYK/16-bit files—privacy-respecting and time-boxed."
      }
    },
    {
      '@type': 'Question',
      'name': 'Can you handle complex DWG/DXF?',
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': '2D DXF works in-browser. Pro (Beta) will add high-fidelity DWG/DXF via secure cloud processing for intricate drawings and 3D entities.'
      }
    },
    {
        '@type': 'Question',
        'name': 'Is my image ever uploaded to a server or stored?',
        'acceptedAnswer': {
            '@type': 'Answer',
            'text': 'No—your images are converted instantly and privately, directly in your browser. Files never leave your device.'
        }
    },
    {
        '@type': 'Question',
        'name': 'Which image formats can I convert?',
        'acceptedAnswer': {
            '@type': 'Answer',
            'text': 'You can convert between JPEG, PNG, GIF, AVIF, WebP, and HEIC. You can also convert PDF pages to images and import basic PSD and DXF files. More formats are coming soon!'
        }
    }
  ]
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
         <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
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
