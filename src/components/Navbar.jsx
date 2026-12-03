import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Menu,
  X,
  Globe,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useStudioSettings } from '../context/StudioSettingsContext';
import { isSupabaseConfigured } from '../lib/supabase';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const { settings } = useStudioSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/services', label: t.nav.services },
    { to: '/#portfolio', label: t.nav.portfolio },
    { to: '/#contact', label: t.nav.contact },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian-950/90 backdrop-blur-md">
      {!isSupabaseConfigured && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-center text-xs text-amber-200">
          <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5 text-amber-400" />
          Supabase environment variables are not configured yet. Copy{' '}
          <code className="rounded bg-black/40 px-1 py-0.5 text-gold-300">.env.example</code> to{' '}
          <code className="rounded bg-black/40 px-1 py-0.5 text-gold-300">.env</code> and follow{' '}
          <code className="rounded bg-black/40 px-1 py-0.5 text-gold-300">
            docs/SUPABASE_SETUP_GUIDE.md
          </code>
          .
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setMobileOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/50 bg-gold-500/10 text-gold-400 transition group-hover:bg-gold-500 group-hover:text-black">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <p className="font-serif text-sm font-bold tracking-wider text-white sm:text-base">
              {settings.studio_name}
            </p>
            <p className="text-[11px] tracking-wide text-gold-400/90">
              {lang === 'hi' ? settings.tagline_hi : settings.tagline}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) =>
            link.to.startsWith('/#') ? (
              <a
                key={link.to}
                href={link.to}
                className="text-sm font-medium text-neutral-300 transition hover:text-gold-400"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition ${
                  isActive(link.to) ? 'text-gold-400' : 'text-neutral-300 hover:text-gold-400'
                }`}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-obsidian-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-gold-500/60 hover:text-gold-300"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5 text-gold-400" />
            {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>

          {user ? (
            <>
              {isAdmin ? (
                <Link to="/admin" className="btn-gold !py-2 !px-4 !text-xs">
                  <ShieldCheck className="h-4 w-4" />
                  {t.nav.adminPanel}
                </Link>
              ) : (
                <Link to="/dashboard" className="btn-gold !py-2 !px-4 !text-xs">
                  <LayoutDashboard className="h-4 w-4" />
                  {t.nav.dashboard}
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="btn-dark !py-2 !px-3 !text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.nav.logout}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline-gold !py-2 !px-4 !text-xs">
                {t.nav.login}
              </Link>
              <Link to="/register" className="btn-gold !py-2 !px-4 !text-xs">
                {t.nav.register}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-gold-300"
          >
            <Globe className="h-3.5 w-3.5" />
            {lang === 'en' ? 'हिन्दी' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-white/15 p-2 text-white"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-obsidian-900 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) =>
              link.to.startsWith('/#') ? (
                <a
                  key={link.to}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5"
                >
                  {link.label}
                </Link>
              )
            )}
            <hr className="border-white/10" />
            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-gold w-full"
                >
                  {isAdmin ? t.nav.adminPanel : t.nav.dashboard}
                </Link>
                <button type="button" onClick={handleLogout} className="btn-dark w-full">
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline-gold w-full"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-gold w-full"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
