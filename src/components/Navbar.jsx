import { useState } from 'react';
import { Building2, Plus, Menu, Users, X } from 'lucide-react';

export default function Navbar({
  t,
  activeSection,
  currentRoute,
  scrollToSection,
  onNavigate,
  onOpenModal,
  onJoinAsWorker
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: t.navHome, href: '#home' },
    { id: 'services', label: t.navServices, href: '#services' },
    { id: 'workers', label: t.navWorkers, href: '/workers', route: true },
    { id: 'notices', label: t.navNotices, href: '#notices' },
    { id: 'transparency', label: t.navTransparency, href: '#transparency' }
  ];

  const handleNav = (event, item) => {
    event.preventDefault();
    if (item.route) onNavigate(item.href);
    else scrollToSection(item.id);
    setMobileOpen(false);
  };

  const renderNavItem = (item, mobile = false) => {
    const active = item.route ? currentRoute === item.href : activeSection === item.id;
    const className = mobile
      ? 'block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
      : `rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition ${
        active
          ? 'bg-emerald-50 text-emerald-700'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      }`;

    return (
      <a
        key={item.id}
        href={item.href}
        onClick={(event) => handleNav(event, item)}
        aria-current={active ? 'page' : undefined}
        className={className}
      >
        {item.label}
      </a>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            scrollToSection('home');
            setMobileOpen(false);
          }}
          className="flex min-w-0 shrink items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0d342d] text-white shadow-[0_5px_14px_rgba(13,52,45,0.25)] ring-1 ring-amber-300/50">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-serif text-lg font-bold leading-none tracking-tight text-slate-950">{t.brand}</div>
            <div className="mt-1 truncate text-[10px] font-medium tracking-wide text-slate-500 sm:text-[11px]">{t.tagline}</div>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => renderNavItem(item))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onJoinAsWorker}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-900/15 bg-white px-2.5 py-2 text-xs font-semibold text-[#0d342d] transition hover:border-emerald-900/30 hover:bg-emerald-50/70 sm:px-3 sm:text-sm"
          >
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Join as Worker</span>
          </button>
          <button
            type="button"
            onClick={onOpenModal}
            aria-label={t.reportBtn}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0d342d] px-2.5 py-2 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(13,52,45,0.2)] transition hover:bg-[#12483d] hover:shadow-md sm:px-4"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t.reportBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden shrink-0 p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => renderNavItem(item, true))}
        </div>
      )}
    </header>
  );
}