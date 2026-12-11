import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';

export const metadata: Metadata = {
  title: 'AUREL — Create. Customize. Make It Yours. | Luxury Creative Studio Platform',
  description:
    'Discover beautifully crafted graphic and video templates. Customize every detail in our live browser studios and export instantly for free.',
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  return <HomeClient />;
}
