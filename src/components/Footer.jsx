import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Phone, Mail, MapPin, Instagram, Youtube, Facebook, MessageCircle, Shield } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStudioSettings } from '../context/StudioSettingsContext';

export default function Footer() {
  const { lang, t } = useLanguage();
  const { settings } = useStudioSettings();

  const whatsappUrl = `https://wa.me/${(settings.whatsapp_number || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hello ${settings.studio_name}, I would like to inquire about photography booking.`
  )}`;

  return (
    <footer className="border-t border-white/10 bg-obsidian-950 text-neutral-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-400">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-white">{settings.studio_name}</h3>
              <p className="text-xs text-gold-400">
                {lang === 'hi' ? settings.tagline_hi : settings.tagline}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            {lang === 'hi'
              ? 'शादी, प्री-वेडिंग, सिनेमैटिक फिल्म, मैटरनिटी, बेबी, ड्रोन और इवेंट फोटोग्राफी के लिए विश्वसनीय प्रीमियम स्टूडियो।'
              : 'Luxury wedding, pre-wedding, cinematic film, maternity, baby, drone, and event photography with secure online booking and private client galleries.'}
          </p>
          <div className="mt-5 flex items-center gap-3">
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/10 p-2 text-neutral-300 transition hover:border-gold-500 hover:text-gold-400"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
            )}
            {settings.youtube_url && (
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/10 p-2 text-neutral-300 transition hover:border-gold-500 hover:text-gold-400"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
            )}
            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/10 p-2 text-neutral-300 transition hover:border-gold-500 hover:text-gold-400"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-400">
            {t.footer.quickLinks}
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="transition hover:text-white">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link to="/services" className="transition hover:text-white">
                {t.nav.services}
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="transition hover:text-white">
                {t.nav.dashboard}
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-white">
                {t.nav.login}
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-neutral-500 transition hover:text-gold-400">
                <Shield className="h-3.5 w-3.5" />
                {t.footer.adminPortal}
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-400">
            {t.footer.contactInfo}
          </h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{lang === 'hi' ? settings.address_hi : settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              <a href={`tel:${settings.phone}`} className="hover:text-white">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold-400" />
              <a href={`mailto:${settings.email}`} className="hover:text-white">
                {settings.email}
              </a>
            </li>
          </ul>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <MessageCircle className="h-4 w-4" />
            {t.footer.whatsappChat}
          </a>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} {settings.studio_name}. {t.footer.rights}
      </div>
    </footer>
  );
}
