'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FaqItem } from '@/data/siteData';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-champagne/25 border-y border-champagne/25 bg-pure rounded-2xl px-6 sm:px-8 shadow-[0_16px_44px_-28px_rgba(34,29,27,0.12)]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="py-5 sm:py-6">
            <button
              type="button"
              className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span
                className={`font-display text-lg sm:text-xl font-medium transition-colors ${
                  isOpen ? 'text-garnet' : 'text-ink group-hover:text-garnet'
                }`}
              >
                {item.question}
              </span>
              <span
                className={`w-8 h-8 rounded-full border shrink-0 flex items-center justify-center transition-all duration-300 ${
                  isOpen
                    ? 'bg-garnet border-garnet text-alabaster rotate-45'
                    : 'bg-alabaster border-champagne/40 text-champagnedeep group-hover:border-garnet group-hover:text-garnet'
                }`}
              >
                <Plus className="w-4 h-4" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: LUXURY_EASE }}
                  className="overflow-hidden"
                >
                  <p className="pt-4 pr-8 text-sm sm:text-[15px] text-inkmuted leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
