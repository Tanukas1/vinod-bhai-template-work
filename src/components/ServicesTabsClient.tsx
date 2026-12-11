'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, MailOpen, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  SERVICES_PAGE_CUSTOM,
  SERVICES_PAGE_INVITATION,
  SERVICES_PAGE_VIDEO,
  type ServiceItem,
} from '@/data/siteData';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

type TabKey = 'video' | 'invitation' | 'custom';

const TABS: {
  key: TabKey;
  label: string;
  icon: string;
  items: ServiceItem[];
  startNum: number;
}[] = [
  {
    key: 'video',
    label: 'Video Services',
    icon: 'fa-solid fa-clapperboard',
    items: SERVICES_PAGE_VIDEO,
    startNum: 1,
  },
  {
    key: 'invitation',
    label: 'Invitation & Stationery',
    icon: 'fa-solid fa-envelope-open-text',
    items: SERVICES_PAGE_INVITATION,
    startNum: 31,
  },
  {
    key: 'custom',
    label: 'Custom Creations',
    icon: 'fa-solid fa-palette',
    items: SERVICES_PAGE_CUSTOM,
    startNum: 49,
  },
];

export default function ServicesTabsClient() {
  const [activeTab, setActiveTab] = useState<TabKey>('video');
  const [query, setQuery] = useState('');

  const currentTab = TABS.find((t) => t.key === activeTab) || TABS[0];

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return currentTab.items;
    return currentTab.items.filter((item) => item.name.toLowerCase().includes(q));
  }, [currentTab, query]);

  return (
    <div>
      {/* Controls Row */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-5 mb-10">
        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 bg-pure border border-champagne/30 rounded-full p-1.5 shadow-sm">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-4 sm:px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer ${
                  isActive ? 'text-alabaster' : 'text-inkmuted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="services-page-tab"
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="absolute inset-0 rounded-full bg-garnet"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <i className={`${tab.icon} text-[11px]`} />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-alabaster/20 text-alabaster' : 'bg-ivory text-champagnedeep'
                    }`}
                  >
                    {tab.items.length}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-inksubtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${currentTab.label.toLowerCase()}…`}
            aria-label="Filter services"
            className="w-full bg-pure border border-champagne/35 rounded-full pl-10 pr-9 py-2.5 text-sm text-ink placeholder:text-inksubtle focus:outline-none focus:border-garnet"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-inksubtle hover:text-garnet cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Invitation Intro Callout */}
      {activeTab === 'invitation' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: LUXURY_EASE }}
          className="mb-8 bg-pure border border-champagne/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5"
        >
          <div className="w-12 h-12 rounded-full bg-garnettint border border-garnet/15 text-garnet flex items-center justify-center shrink-0">
            <MailOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-medium text-ink">
              Invitation &amp; Stationery Suite
            </h3>
            <p className="text-sm text-inkmuted mt-1 max-w-2xl leading-relaxed">
              From the first digital save-the-date to acrylic box suites and QR RSVP cards — every
              piece is art-directed to set the tone for your wedding.
            </p>
          </div>
        </motion.div>
      )}

      {/* Architectural Service Ledger */}
      {filteredItems.length > 0 ? (
        <motion.div
          key={`${activeTab}-${filteredItems.length}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: LUXURY_EASE }}
          className="bg-pure border border-champagne/25 rounded-2xl overflow-hidden shadow-[0_20px_54px_-30px_rgba(34,29,27,0.12)]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-champagne/20">
            {filteredItems.map((service) => {
              const originalIndex = currentTab.items.findIndex((s) => s.name === service.name);
              const num = String(currentTab.startNum + originalIndex).padStart(2, '0');
              return (
                <div
                  key={service.name}
                  className="group bg-pure hover:bg-alabaster px-6 py-5 flex items-center gap-4 transition-colors duration-200"
                >
                  <div className="w-10 h-10 rounded-full bg-ivory border border-champagne/35 text-champagnedeep group-hover:bg-garnet group-hover:border-garnet group-hover:text-alabaster flex items-center justify-center text-sm shrink-0 transition-all duration-300">
                    <i className={service.icon} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display text-lg font-medium text-ink group-hover:text-garnet transition-colors truncate">
                      {service.name}
                    </div>
                    <Link
                      href={`/contact?items=${encodeURIComponent(service.name)}`}
                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-inksubtle group-hover:text-garnet font-semibold mt-0.5 transition-colors"
                    >
                      <span>Enquire</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                  <span className="font-display italic text-lg text-champagne/70 group-hover:text-garnet transition-colors">
                    {num}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      ) : (
        <div className="bg-pure border border-champagne/25 rounded-2xl py-16 px-6 text-center">
          <p className="font-display italic text-2xl text-ink mb-2">
            No services matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-inkmuted mb-6">
            Try clearing your search or switching to another studio category.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="inline-flex items-center gap-2 bg-garnet text-alabaster px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
}
