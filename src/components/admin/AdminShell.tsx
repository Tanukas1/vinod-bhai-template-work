'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Bell,
  CreditCard,
  Download,
  ExternalLink,
  Film,
  FolderHeart,
  FolderTree,
  HeartHandshake,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageSquareHeart,
  Palette,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import BrandLogo from '@/components/BrandLogo';

export interface AdminIdentity {
  id: number;
  fullName: string;
  email: string;
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
}

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: null },
  { href: '/admin/users', label: 'Users & Roles', icon: Users, perm: 'users.view' },
  { href: '/admin/templates', label: 'All Templates', icon: Layers, perm: 'templates.view' },
  { href: '/admin/graphics', label: 'Graphics', icon: Palette, perm: 'templates.view' },
  { href: '/admin/videos', label: 'Videos', icon: Film, perm: 'templates.view' },
  { href: '/admin/wedding-invitations', label: 'Wedding Invites', icon: HeartHandshake, perm: 'templates.view' },
  { href: '/admin/gallery', label: 'Gallery CMS', icon: ImageIcon, perm: 'templates.view' },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree, perm: 'categories.manage' },
  { href: '/admin/projects', label: 'Customer Projects', icon: FolderHeart, perm: 'users.view' },
  { href: '/admin/downloads', label: 'Download Control', icon: Download, perm: 'downloads.view' },
  { href: '/admin/download-requests', label: 'Approval Requests', icon: Inbox, perm: 'downloads.approve' },
  { href: '/admin/payments', label: 'Payments & Gateway', icon: CreditCard, perm: 'orders.manage' },
  { href: '/admin/orders', label: 'Orders Ledger', icon: ShoppingBag, perm: 'orders.manage' },
  { href: '/admin/analytics', label: 'Analytics & CSV', icon: BarChart3, perm: 'analytics.view' },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquareHeart, perm: 'support.manage' },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell, perm: 'notifications.view' },
  { href: '/admin/settings', label: 'Settings & RBAC', icon: Settings, perm: null },
  { href: '/admin/activity-logs', label: 'Audit & Health', icon: Activity, perm: 'audit.view' },
];

export default function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: (admin: AdminIdentity) => ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminIdentity | null>(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (!data.admin) {
          router.replace('/admin/login');
          return;
        }
        setAdmin(data.admin);
        setChecking(false);
      })
      .catch(() => {
        if (active) router.replace('/admin/login');
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/admin/auth/me', { method: 'POST' });
    router.replace('/admin/login');
  };

  if (checking || !admin) {
    return (
      <div className="min-h-screen bg-porcelain flex items-center justify-center text-sm text-inkmuted">
        Verifying administrator session…
      </div>
    );
  }

  const visibleNav = ADMIN_NAV.filter(
    (item) => !item.perm || admin.isSuperAdmin || admin.permissions.includes(item.perm)
  );

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-obsidian text-porcelain p-5">
      <div>
        <div className="flex items-center justify-between pb-5 border-b border-white/10">
          <Link href="/admin/dashboard" onClick={() => setSidebarOpen(false)}>
            <BrandLogo variant="light" size="sm" showTagline />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 mb-5 px-3 py-2.5 rounded-xl bg-graphite border border-white/10">
          <div className="text-xs font-semibold truncate">{admin.fullName}</div>
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-brasslight mt-0.5">
            {admin.roles[0]?.replace('_', ' ') || 'Admin'}
          </div>
        </div>

        <nav className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                  active
                    ? 'bg-brasslight text-obsidian font-semibold'
                    : 'text-porcelain/70 hover:text-porcelain hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-porcelain/80"
        >
          <span>View Marketplace</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-porcelain text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full overflow-y-auto shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-obsidian/50 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-alabaster border-b border-sand px-5 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl border border-sand bg-porcelain flex items-center justify-center cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-obsidian truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-inkmuted truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/admin/activity-logs"
              className="w-9 h-9 rounded-full border border-sand bg-porcelain hover:border-brass flex items-center justify-center text-ink"
              aria-label="Admin notifications and logs"
            >
              <Bell className="w-4 h-4 text-brassdeep" />
            </Link>
            <Link
              href="/admin/templates"
              className="hidden sm:inline-flex items-center gap-1.5 bg-obsidian text-porcelain px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.16em] font-semibold"
            >
              + Upload Template
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children(admin)}</main>
      </div>
    </div>
  );
}
