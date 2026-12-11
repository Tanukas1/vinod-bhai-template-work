'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, Sparkles } from 'lucide-react';

export default function FloatingButtons() {
  const pathname = usePathname();
  if (
    pathname.startsWith('/editor') ||
    pathname.startsWith('/video-editor') ||
    pathname.startsWith('/admin')
  ) {
    return null;
  }

  return (
    <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-40 flex flex-col gap-3">
      <Link
        href="/editor"
        aria-label="Open Live Graphic Studio"
        className="group relative w-12 h-12 rounded-full bg-obsidian hover:bg-charcoal text-brasslight border border-brass/40 flex items-center justify-center shadow-[0_14px_30px_-10px_rgba(18,18,20,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105"
      >
        <Sparkles className="w-4 h-4" />
        <span className="pointer-events-none hidden sm:block absolute right-14 top-1/2 -translate-y-1/2 translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 bg-alabaster border border-sand text-obsidian text-[11px] font-semibold tracking-[0.14em] uppercase px-3 py-1.5 rounded-lg shadow-md whitespace-nowrap">
          Open Studio
        </span>
      </Link>

      <Link
        href="/contact"
        aria-label="Contact AUREL Atelier"
        className="group relative w-12 h-12 rounded-full bg-alabaster hover:bg-stone text-obsidian border border-sand flex items-center justify-center shadow-[0_14px_30px_-10px_rgba(18,18,20,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105"
      >
        <MessageSquare className="w-4 h-4 text-brassdeep" />
        <span className="pointer-events-none hidden sm:block absolute right-14 top-1/2 -translate-y-1/2 translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 bg-alabaster border border-sand text-obsidian text-[11px] font-semibold tracking-[0.14em] uppercase px-3 py-1.5 rounded-lg shadow-md whitespace-nowrap">
          Studio Concierge
        </span>
      </Link>
    </div>
  );
}
