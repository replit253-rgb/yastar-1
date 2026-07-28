import { useState } from 'react';
import { useLocation } from 'wouter';
import {
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  ShieldCheck,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Manajemen Akun', href: '/admin/akun', icon: <Users className="h-4 w-4" /> },
  { label: 'Akses Role & Modul', href: '/admin/roles', icon: <ShieldCheck className="h-4 w-4" />, badge: 'Admin' },
  { label: 'CMS Landing Page', href: '/admin/cms', icon: <FileText className="h-4 w-4" /> },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

export function AdminLayout({ children, onLogout }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('yastar_admin_sidebar_collapsed');
      if (saved !== null) {
        return saved === 'true';
      }
    } catch {
      // ignore
    }
    return false; // Default terbuka untuk admin agar mudah navigasi
  });

  function toggleCollapse() {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('yastar_admin_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function handleNav(href: string) {
    setLocation(href);
    setMobileOpen(false);
  }

  const activeNav = NAV_ITEMS.find((item) =>
    location === item.href || (item.href !== '/admin/dashboard' && location.startsWith(item.href))
  ) || NAV_ITEMS[0];

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full select-none bg-card">
      {/* Header / Logo */}
      <div
        className={cn(
          'flex items-center h-14 border-b border-border transition-all px-3.5',
          collapsed ? 'justify-center' : 'justify-between'
        )}
      >
        <div className="flex items-center gap-2.5 overflow-hidden cursor-pointer" onClick={() => handleNav('/admin/dashboard')}>
          <img src={`${basePath}/logo.svg`} alt="Yastar Admin" className="h-7 w-7 rounded-lg shrink-0" />
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm truncate">Yastar Admin</span>
              <span className="text-[10px] text-muted-foreground leading-none">Panel Kontrol</span>
            </div>
          )}
        </div>

        {!collapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0"
            onClick={toggleCollapse}
            title="Sembunyikan Sidebar"
            data-testid="button-collapse-admin-sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-3 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            location === item.href || (item.href !== '/admin/dashboard' && location.startsWith(item.href));

          const buttonContent = (
            <button
              onClick={() => handleNav(item.href)}
              className={cn(
                'w-full flex items-center rounded-md text-sm transition-colors text-left',
                collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2',
                isActive
                  ? 'bg-primary text-primary-foreground font-medium shadow-xs'
                  : 'text-foreground/75 hover:bg-accent hover:text-foreground'
              )}
              data-testid={`admin-nav-${item.href.replace('/admin/', '')}`}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && !isActive && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="h-3.5 w-3.5 ml-auto shrink-0 opacity-70" />}
                </>
              )}
            </button>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.href} delayDuration={100}>
                <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
                <TooltipContent side="right" className="flex items-center gap-2">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] px-1 py-0.2 rounded bg-primary-foreground/20 text-primary-foreground">
                      {item.badge}
                    </span>
                  )}
                </TooltipContent>
              </Tooltip>
            );
          }

          return <div key={item.href}>{buttonContent}</div>;
        })}
      </nav>

      {/* Admin Footer */}
      <div className="border-t border-border p-2.5">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Tooltip delayDuration={100}>
              <TooltipTrigger asChild>
                <div className="h-8 w-8 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-300">
                  A
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p className="font-medium text-xs">Administrator</p>
                <p className="text-[10px] opacity-80">Hak Akses Utama</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip delayDuration={100}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={onLogout}
                  data-testid="button-admin-signout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Keluar Admin</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <div className="h-8 w-8 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-300 shrink-0">
                A
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate text-foreground">Administrator</p>
                <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Role: User Admin
                </Badge>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-xs text-muted-foreground hover:text-foreground h-8"
              onClick={onLogout}
              data-testid="button-admin-logout"
            >
              <LogOut className="h-3.5 w-3.5 mr-2" />
              Keluar Admin
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 border-r border-border transition-all duration-300 sticky top-0 h-screen',
          isCollapsed ? 'w-16' : 'w-60'
        )}
      >
        {renderSidebarContent(isCollapsed)}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-card transition-transform duration-300 md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar Header */}
        <header className="h-14 border-b border-border bg-card/50 backdrop-blur-xs px-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-8 w-8 text-muted-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            {/* Desktop Expand Button if collapsed */}
            {isCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:flex h-8 w-8 text-muted-foreground hover:text-foreground shrink-0"
                onClick={toggleCollapse}
                title="Buka Sidebar"
                data-testid="button-expand-admin-sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </Button>
            )}

            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">{activeNav.label}</span>
              <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20 hidden sm:inline-flex">
                Panel Admin
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200">
              <ShieldCheck className="h-3 w-3 mr-1" />
              Session Aktif
            </Badge>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}

