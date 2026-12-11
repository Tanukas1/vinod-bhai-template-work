'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Download,
  FolderHeart,
  Heart,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { LUXURY_EASE } from '@/components/ui/MotionPrimitives';

interface AuthSessionUser {
  id: number;
  fullName: string;
  email: string;
}

interface QuickSearchResult {
  id: number;
  slug: string;
  title: string;
  kind: 'graphic' | 'video' | 'wedding_invitation';
  category_name: string | null;
  thumbnail_url: string;
}

const GRAPHIC_MEGA = [
  'Instagram Posts',
  'Instagram Stories',
  'Social Media Ads',
  'Business Posters',
  'Flyers',
  'Brochures',
  'Business Cards',
  'YouTube Thumbnails',
  'Banners',
  'Invitations',
  'Marketing Creatives',
  'Brand Identity',
  'Logo Templates',
  'Event Posters',
];

const WEDDING_MEGA = [
  'Royal Wedding Invitations',
  'Luxury Wedding Invitations',
  'Traditional Indian Weddings',
  'Modern Minimal Weddings',
  'Floral Invitations',
  'Hindu Wedding Invitations',
  'Muslim Wedding Invitations',
  'Sikh Wedding Invitations',
  'Christian Wedding Invitations',
  'Save The Date',
  'Engagement',
  'Haldi',
  'Mehendi',
  'Sangeet',
  'Wedding Ceremony',
  'Reception',
  'Anniversary',
  'Couple Story Videos',
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<'graphics' | 'weddings' | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<QuickSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [user, setUser] = useState<AuthSessionUser | null>(null);

  const profileRef = useRef<HTMLDivElement | null>(null);
  const mobileOpen = openMenuPath === pathname;

  const isHiddenRoute =
    pathname.startsWith('/editor') ||
    pathname.startsWith('/video-editor') ||
    pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) setUser(data?.user ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const q = searchQuery.trim();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/templates?search=${encodeURIComponent(q)}&limit=8`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults((data.templates || []).slice(0, 8));
        }
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchOpen, searchQuery]);

  if (isHiddenRoute) return null;

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'POST' });
    setUser(null);
    setProfileOpen(false);
    router.refresh();
  };

  const getTemplateTarget = (item: QuickSearchResult) => {
    if (item.kind === 'wedding_invitation') return `/wedding-invitations/${item.slug || item.id}`;
    if (item.kind === 'graphic') return `/graphics/${item.slug || item.id}`;
    return `/videos?search=${encodeURIComponent(item.title)}`;
  };

  return (
    <>
      <header
        onMouseLeave={() => setActiveDropdown(null)}
        className="fixed top-0 inset-x-0 z-50"
      >
        {/* Top Luxury Utility Ribbon (Desktop Only, Collapses on Scroll) */}
        <div
          className={`hidden lg:block bg-obsidian text-porcelain/80 border-b border-white/10 transition-all duration-300 overflow-hidden ${
            scrolled ? 'max-h-0 opacity-0 border-b-0' : 'max-h-9 opacity-100'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 h-8 flex items-center justify-between text-[10px] uppercase tracking-[0.22em]">
            <span className="text-brasslight font-medium">
              Maison AUREL · 18 Ceremony Video Suites &amp; Editorial Graphic Studio
            </span>
            <div className="flex items-center gap-5 text-porcelain/70">
              <Link href="/categories" className="hover:text-brasslight transition-colors whitespace-nowrap">
                All Categories
              </Link>
              <Link href="/my-designs" className="hover:text-brasslight transition-colors whitespace-nowrap">
                My Projects
              </Link>
              <Link href="/help" className="hover:text-brasslight transition-colors whitespace-nowrap">
                Help Center
              </Link>
              <Link href="/faq" className="hover:text-brasslight transition-colors whitespace-nowrap">
                FAQ
              </Link>
            </div>
          </div>
        </div>

        {/* Main Editorial Header Bar */}
        <div
          className={`transition-all duration-300 border-b ${
            scrolled
              ? 'bg-porcelain/95 backdrop-blur-xl border-sand shadow-[0_14px_38px_-22px_rgba(27,22,20,0.22)]'
              : 'bg-porcelain/90 backdrop-blur-md border-sand/70'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
            {/* Brand Logo */}
            <Link href="/" className="shrink-0" aria-label="AUREL Maison Atelier Home">
              <BrandLogo variant="dark" size="sm" showTagline />
            </Link>

            {/* Centered Architectural Floating Nav Rail */}
            <nav
              className="hidden lg:flex items-center bg-alabaster/90 border border-sand rounded-full p-1 shadow-[0_6px_20px_-14px_rgba(27,22,20,0.18)]"
              aria-label="Primary Navigation"
            >
              {[
                { href: '/', label: 'Home', dropdown: null as null | 'graphics' | 'weddings' },
                { href: '/graphics', label: 'Graphics', dropdown: 'graphics' as const },
                { href: '/videos', label: 'Videos', dropdown: null },
                { href: '/wedding-invitations', label: 'Weddings', dropdown: 'weddings' as const },
                { href: '/gallery', label: 'Gallery', dropdown: null },
                { href: '/about', label: 'About', dropdown: null },
                { href: '/contact', label: 'Contact', dropdown: null },
              ].map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href) ||
                      (item.href === '/graphics' && pathname.startsWith('/templates/graphic')) ||
                      (item.href === '/videos' && pathname.startsWith('/templates/video'));

                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(item.dropdown)}
                  >
                    <Link
                      href={item.href}
                      className={`relative inline-flex items-center gap-1 px-2.5 xl:px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-semibold whitespace-nowrap transition-colors ${
                        isActive ? 'text-porcelain' : 'text-inkmuted hover:text-obsidian'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="aurel-desktop-nav-pill"
                          transition={{ duration: 0.28, ease: LUXURY_EASE }}
                          className="absolute inset-0 rounded-full bg-obsidian shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                      {item.dropdown && (
                        <ChevronDown
                          className={`relative z-10 w-3 h-3 transition-transform ${
                            activeDropdown === item.dropdown ? 'rotate-180' : ''
                          } opacity-70`}
                        />
                      )}
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* Right Utility & Account Cluster */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search templates and gallery"
                className="inline-flex items-center gap-2 h-9 px-2.5 xl:px-3 rounded-full border border-sand bg-alabaster text-inkmuted hover:text-obsidian hover:border-brass transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-obsidian" />
                <span className="hidden 2xl:inline text-[11px] text-inksubtle">Search</span>
                <kbd className="hidden xl:inline-block text-[9px] font-mono bg-stone px-1.5 py-0.5 rounded text-inkmuted">
                  ⌘K
                </kbd>
              </button>

              <Link
                href="/my-designs?tab=favorites"
                aria-label="Saved Favorites"
                className="w-9 h-9 rounded-full border border-sand bg-alabaster text-garnet hover:border-garnet flex items-center justify-center transition-colors shrink-0"
              >
                <Heart className="w-3.5 h-3.5" />
              </Link>

              {user ? (
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((p) => !p)}
                    className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-sand bg-alabaster hover:border-brass transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="w-7 h-7 rounded-full bg-obsidian text-brasslight text-[11px] font-semibold flex items-center justify-center uppercase">
                      {user.fullName.charAt(0)}
                    </span>
                    <span className="text-xs font-semibold text-obsidian max-w-[90px] truncate">
                      {user.fullName.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-inkmuted" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2, ease: LUXURY_EASE }}
                        className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-alabaster border border-sand shadow-2xl p-2 z-50"
                      >
                        <div className="px-3 py-2 border-b border-sand mb-1">
                          <div className="text-xs font-semibold text-obsidian truncate">{user.fullName}</div>
                          <div className="text-[11px] text-inksubtle truncate">{user.email}</div>
                        </div>
                        <Link
                          href="/account"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-ink hover:bg-stone transition-colors"
                        >
                          <User className="w-3.5 h-3.5 text-brassdeep" />
                          <span>My Profile &amp; Security</span>
                        </Link>
                        <Link
                          href="/my-designs"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-ink hover:bg-stone transition-colors"
                        >
                          <FolderHeart className="w-3.5 h-3.5 text-brassdeep" />
                          <span>My Projects</span>
                        </Link>
                        <Link
                          href="/my-designs?tab=downloads"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-ink hover:bg-stone transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-brassdeep" />
                          <span>My Downloads</span>
                        </Link>
                        <Link
                          href="/my-designs?tab=favorites"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-ink hover:bg-stone transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5 text-garnet" />
                          <span>Favorites</span>
                        </Link>
                        <Link
                          href="/account"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-ink hover:bg-stone transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5 text-brassdeep" />
                          <span>Account Settings</span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-700 hover:bg-red-50 transition-colors mt-1 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="px-3 py-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-obsidian hover:text-garnet transition-colors whitespace-nowrap"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/wedding-invitations"
                    className="group inline-flex items-center gap-1.5 bg-obsidian hover:bg-garnet text-porcelain px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.14em] font-semibold transition-all duration-300 shadow-[0_10px_24px_-12px_rgba(27,22,20,0.48)] whitespace-nowrap"
                  >
                    <Sparkles className="w-3 h-3 text-brasslight shrink-0" />
                    <span>Get Started</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 shrink-0" />
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="w-10 h-10 rounded-full border border-sand bg-alabaster text-obsidian flex items-center justify-center cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpenMenuPath((prev) => (prev === pathname ? null : pathname))}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-sand bg-alabaster text-obsidian hover:border-brass transition-colors cursor-pointer"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Luxury Visual Mega-Menu */}
        <AnimatePresence>
          {activeDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              className="hidden lg:block absolute left-0 right-0 top-full bg-alabaster/98 backdrop-blur-2xl border-b border-sand shadow-[0_28px_64px_-22px_rgba(27,22,20,0.22)]"
            >
              <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-12 gap-7 items-center">
                <div className="col-span-3 pr-5 border-r border-sand">
                  <div className="text-[10px] uppercase tracking-[0.24em] text-brassdeep font-semibold mb-2">
                    {activeDropdown === 'graphics' ? 'Editorial Graphic Suite' : 'Wedding Video Atelier'}
                  </div>
                  <h3 className="font-display text-3xl text-obsidian leading-tight mb-2.5">
                    {activeDropdown === 'graphics'
                      ? 'Curated Print & Brand Art'
                      : 'Sacred Ceremony Films'}
                  </h3>
                  <p className="text-xs text-inkmuted leading-relaxed mb-5">
                    {activeDropdown === 'graphics'
                      ? 'Posters, flyers, luxury stationery, and social campaign layouts ready to customize.'
                      : 'Personalize couple names, dates, venues, family blessings, and background music across 18 traditions.'}
                  </p>
                  <Link
                    href={activeDropdown === 'graphics' ? '/graphics' : '/wedding-invitations'}
                    onClick={() => setActiveDropdown(null)}
                    className="inline-flex items-center gap-1.5 bg-obsidian hover:bg-garnet text-porcelain px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.16em] font-semibold transition-colors"
                  >
                    <span>View Full Catalog</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="col-span-6">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-inksubtle font-semibold mb-3">
                    Browse By Category
                  </div>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                    {(activeDropdown === 'graphics' ? GRAPHIC_MEGA : WEDDING_MEGA).map((cat) => (
                      <Link
                        key={cat}
                        href={
                          activeDropdown === 'graphics'
                            ? `/graphics?category=${encodeURIComponent(cat)}`
                            : `/wedding-invitations?category=${encodeURIComponent(cat)}`
                        }
                        onClick={() => setActiveDropdown(null)}
                        className="text-xs text-inkmuted hover:text-garnet transition-colors py-1 truncate"
                      >
                        {cat}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="col-span-3">
                  <Link
                    href={
                      activeDropdown === 'graphics'
                        ? '/graphics/botanical-wax-seal-invitation'
                        : '/wedding-invitations/udaipur-heritage-royal-invite'
                    }
                    onClick={() => setActiveDropdown(null)}
                    className="group block relative rounded-2xl overflow-hidden border border-sand aspect-[16/11] bg-stone"
                  >
                    <img
                      src={
                        activeDropdown === 'graphics'
                          ? '/images/generated/tpl-botanical-invite.jpg'
                          : '/images/generated/wedding-royal-palace.jpg'
                      }
                      alt="Featured Collection"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-porcelain">
                      <span className="text-[9px] uppercase tracking-[0.2em] text-brasslight block">
                        Featured Highlight
                      </span>
                      <span className="font-display text-lg">
                        {activeDropdown === 'graphics'
                          ? 'Botanical Wax Seal Suite'
                          : 'Udaipur Palace Royal Scroll'}
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpenMenuPath(null)}
              className="fixed inset-0 bg-obsidian/45 backdrop-blur-[2px] z-[55] lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="fixed top-0 right-0 h-full w-[86%] max-w-sm bg-porcelain border-l border-sand z-[60] shadow-2xl flex flex-col justify-between p-6 lg:hidden overflow-y-auto"
              aria-label="Mobile Navigation"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-sand">
                  <Link href="/" onClick={() => setOpenMenuPath(null)}>
                    <BrandLogo variant="dark" size="sm" showTagline />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpenMenuPath(null)}
                    className="w-10 h-10 rounded-full border border-sand bg-alabaster text-obsidian flex items-center justify-center cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <ul className="flex flex-col gap-1 mt-5">
                  {[
                    { href: '/', label: 'Home' },
                    { href: '/graphics', label: 'Graphics Marketplace' },
                    { href: '/videos', label: 'Video Invitations' },
                    { href: '/wedding-invitations', label: 'Wedding Invitations' },
                    { href: '/gallery', label: 'Editorial Gallery' },
                    { href: '/categories', label: 'All Categories' },
                    { href: '/my-designs', label: 'My Projects & Favorites' },
                    { href: '/about', label: 'About AUREL' },
                    { href: '/contact', label: 'Contact' },
                  ].map((link, idx) => {
                    const isActive = pathname === link.href;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setOpenMenuPath(null)}
                          className={`flex items-center justify-between py-2.5 px-3.5 rounded-xl text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                            isActive ? 'bg-obsidian text-porcelain' : 'text-ink hover:bg-stone'
                          }`}
                        >
                          <span>{link.label}</span>
                          <span className="font-mono text-[10px] opacity-55">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="pt-5 mt-5 border-t border-sand space-y-2.5">
                {user ? (
                  <>
                    <Link
                      href="/account"
                      onClick={() => setOpenMenuPath(null)}
                      className="w-full inline-flex items-center justify-center gap-2 bg-obsidian text-porcelain px-5 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                    >
                      <User className="w-3.5 h-3.5 text-brasslight" />
                      <span>{user.fullName}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full inline-flex items-center justify-center gap-2 bg-alabaster border border-sand text-red-700 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpenMenuPath(null)}
                      className="w-full inline-flex items-center justify-center bg-alabaster border border-sand text-obsidian px-5 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpenMenuPath(null)}
                      className="w-full inline-flex items-center justify-center bg-obsidian text-porcelain px-5 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Global Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSearchOpen(false);
            }}
            className="fixed inset-0 z-[70] bg-obsidian/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          >
            <div className="bg-porcelain border border-sand rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center gap-3 pb-4 border-b border-sand">
                <Search className="w-4 h-4 text-brassdeep shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search royal invitations, haldi reels, Instagram posters..."
                  className="flex-1 bg-transparent text-sm text-obsidian focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="w-8 h-8 rounded-full border border-sand bg-alabaster flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-sand">
                {searching ? (
                  <p className="py-6 text-center text-xs text-inkmuted">Searching catalog…</p>
                ) : searchResults.length === 0 ? (
                  <p className="py-6 text-center text-xs text-inkmuted">
                    No matching designs found. Try searching &ldquo;Royal&rdquo;, &ldquo;Haldi&rdquo;, or &ldquo;Poster&rdquo;.
                  </p>
                ) : (
                  searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={getTemplateTarget(item)}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between gap-4 py-3 hover:bg-stone/70 px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.thumbnail_url}
                          alt={item.title}
                          className="w-11 h-11 rounded-lg object-cover border border-sand shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-obsidian truncate">{item.title}</div>
                          <div className="text-[11px] text-inkmuted truncate">
                            {item.category_name || item.kind.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-brassdeep shrink-0" />
                    </Link>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
