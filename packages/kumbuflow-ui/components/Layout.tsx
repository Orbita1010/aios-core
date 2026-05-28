'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ApiClient } from '@/lib/api-client';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/customers', label: 'Clientes', icon: '👥' },
  { href: '/products', label: 'Produtos', icon: '📦' },
  { href: '/orders', label: 'Pedidos', icon: '🛒' },
  { href: '/billing', label: 'Faturação', icon: '📄' },
  { href: '/reports', label: 'Relatórios', icon: '📈' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = router.pathname;
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    ApiClient.logout();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-[rgb(var(--kf-bg))]">
      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? 'w-20' : 'w-64'
        } bg-slate-950/95 border-r border-slate-900 text-white flex flex-col transition-all duration-300 shadow-[4px_0_24px_rgba(0,0,0,0.15)] z-20`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-slate-900/60">
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-xl font-bold bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 bg-clip-text text-transparent tracking-wide">
                KumbuFlow
              </h1>
              <p className="text-[9px] text-slate-500 tracking-widest uppercase mt-0.5 font-semibold">
                ERP Lite · Angola
              </p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg hover:bg-slate-900 transition-colors text-slate-400 hover:text-white"
            title={collapsed ? 'Expandir' : 'Recolher'}
          >
            {collapsed ? '▶' : '◀'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} legacyBehavior>
                <a
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-250 group active:scale-98 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500/15 to-orange-500/10 text-amber-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] border border-amber-500/20'
                      : 'text-slate-400 hover:bg-slate-900/60 hover:text-white border border-transparent'
                  }`}
                >
                  <span className={`text-lg flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-amber-400 scale-105' : 'text-slate-400 group-hover:text-slate-200'}`}>{item.icon}</span>
                  {!collapsed && (
                    <span className="text-sm font-medium tracking-wide">{item.label}</span>
                  )}
                  {isActive && !collapsed && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgb(245,158,11)]" />
                  )}
                </a>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-slate-900/60">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 w-full px-3.5 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 active:scale-97 ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <span className="text-lg">🚪</span>
            {!collapsed && <span className="text-sm font-semibold tracking-wide">Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Top bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/40 px-8 py-4.5 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 tracking-wide capitalize">
                {navItems.find((i) => i.href === pathname)?.label || 'KumbuFlow'}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-400">v0.2.0</span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-extrabold shadow-[0_2px_8px_rgba(245,158,11,0.35)] ring-2 ring-amber-400/20">
                K
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="p-8 flex-1">{children}</div>
      </main>
    </div>
  );
}
