import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingButtons from '@/components/FloatingButtons';
import { MotionProvider } from '@/components/ui/MotionPrimitives';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const grotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-grotesk',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'AUREL — Create. Customize. Make It Yours. | Luxury Creative Studio Platform',
    template: '%s | AUREL Creative Studio',
  },
  description:
    'AUREL is a luxury creative design & template customization platform. Discover editorial graphic templates, motion video templates, live canvas customization, and instant export.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'AUREL Creative Studio',
    title: 'AUREL — Create. Customize. Make It Yours.',
    description:
      'Discover beautifully crafted creative templates. Customize every detail in our live studio and bring your ideas to life.',
    images: [
      {
        url: '/images/generated/hero-atelier.png',
        alt: 'AUREL Creative Design Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AUREL — Create. Customize. Make It Yours.',
    description:
      'Luxury graphic and video template marketplace with live browser studio customization.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${playfair.variable} ${jakarta.variable} ${grotesk.variable} ${mono.variable}`}
    >
      <body className="bg-porcelain text-ink antialiased">
        <MotionProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <FloatingButtons />
        </MotionProvider>
      </body>
    </html>
  );
}
