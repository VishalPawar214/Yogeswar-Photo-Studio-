import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Check,
  Star,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Camera,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStudioSettings } from '../context/StudioSettingsContext';
import { useAuth } from '../context/AuthContext';
import { useServices } from '../hooks/useServices';
import { PORTFOLIO_SHOWCASE, TESTIMONIALS } from '../data/defaultStudioData';
import { formatINR } from '../lib/utils';
import BookingModal from '../components/BookingModal';

export default function HomePage() {
  const { lang, t } = useLanguage();
  const { settings } = useStudioSettings();
  const { user } = useAuth();
  const { services } = useServices();
  const navigate = useNavigate();

  const [bookingModal, setBookingModal] = useState({
    open: false,
    serviceId: '',
    packageId: '',
  });

  const handleBookClick = (serviceId = '', packageId = '') => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/services' } } });
      return;
    }
    setBookingModal({ open: true, serviceId, packageId });
  };

  // Pick wedding packages as featured homepage showcase if DB is seeded
  const featuredService = services[0];
  const featuredPackages = featuredService?.packages || [];

  const whatsappUrl = `https://wa.me/${(settings.whatsapp_number || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hello ${settings.studio_name}, I would like to book a photography session.`
  )}`;

  return (
    <div className="bg-obsidian-950">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1920&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian-950/75 via-obsidian-950/80 to-obsidian-950" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 md:py-32 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t.hero.badge}
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {t.hero.headline1}{' '}
              <span className="bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300 bg-clip-text text-transparent">
                {t.hero.headline2}
              </span>
            </h1>

            <p className="mt-4 font-serif text-lg italic text-gold-300/90">
              “{lang === 'hi' ? settings.tagline_hi : settings.tagline}”
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-300">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => handleBookClick()}
                className="btn-gold px-7 py-3.5 text-sm"
              >
                {t.hero.ctaBook}
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/services" className="btn-outline-gold px-7 py-3.5 text-sm">
                {t.hero.ctaExplore}
              </Link>
            </div>

            {/* Trust Stats */}
            <div className="mt-14 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <div>
                <p className="font-serif text-2xl font-bold text-gold-400 sm:text-3xl">850+</p>
                <p className="mt-1 text-xs text-neutral-400">{t.hero.statEvents}</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-gold-400 sm:text-3xl">12</p>
                <p className="mt-1 text-xs text-neutral-400">{t.hero.statServices}</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-gold-400 sm:text-3xl">100%</p>
                <p className="mt-1 text-xs text-neutral-400">{t.hero.statDelivery}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              {t.sections.servicesTag}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
              {t.sections.servicesTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-neutral-400">{t.sections.servicesSub}</p>
          </div>
          <Link to="/services" className="btn-outline-gold shrink-0">
            {t.sections.viewAllServices}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((svc) => {
            const minPrice = svc.packages?.length
              ? Math.min(...svc.packages.map((p) => p.price))
              : 0;
            return (
              <div
                key={svc.id}
                className="card-luxury group overflow-hidden hover:border-gold-500/50"
              >
                <div className="relative h-52 overflow-hidden bg-obsidian-800">
                  {svc.cover_image_url ? (
                    <img
                      src={svc.cover_image_url}
                      alt={svc.name_en}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gold-500/40">
                      <Camera className="h-12 w-12" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full border border-gold-500/40 bg-black/70 px-3 py-1 text-xs font-medium text-gold-300 backdrop-blur-sm">
                    {t.sections.startingFrom} {formatINR(minPrice)}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-serif text-xl font-semibold text-white">
                    {lang === 'hi' ? svc.name_hi : svc.name_en}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                    {lang === 'hi' ? svc.description_hi : svc.description_en}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <Link
                      to={`/services#${svc.slug}`}
                      className="text-xs font-semibold uppercase tracking-wider text-gold-400 hover:text-gold-300"
                    >
                      {t.sections.viewPackages} →
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleBookClick(svc.id, svc.packages?.[0]?.id)}
                      className="text-xs font-medium text-white hover:text-gold-400"
                    >
                      {t.nav.bookNow}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {services.length === 0 && (
          <div className="mt-8 rounded-2xl border border-gold-500/20 bg-obsidian-900 p-8 text-center">
            <p className="text-sm text-neutral-300">
              Connect your Supabase project and run the 3 SQL migrations in{' '}
              <code className="text-gold-400">supabase/migrations/</code> to load all 12 photography
              services and 36 editable packages.
            </p>
          </div>
        )}
      </section>

      {/* PORTFOLIO SHOWCASE */}
      <section id="portfolio" className="border-y border-white/10 bg-obsidian-900/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              {t.sections.portfolioTag}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
              {t.sections.portfolioTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PORTFOLIO_SHOWCASE.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-obsidian-900"
              >
                <img
                  src={item.image}
                  alt={item.title_en}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-90" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
                    {lang === 'hi' ? item.category_hi : item.category_en}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-white">
                    {lang === 'hi' ? item.title_hi : item.title_en}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PACKAGES */}
      {featuredPackages.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              {t.sections.packagesTag}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
              {t.sections.packagesTitle}
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              {lang === 'hi' ? featuredService.name_hi : featuredService.name_en} —{' '}
              {settings.advance_percentage}% Advance via UPI
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {featuredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className={`relative flex flex-col rounded-2xl border p-6 transition ${
                  pkg.is_popular
                    ? 'border-gold-500 bg-gradient-to-b from-gold-500/10 to-obsidian-900 shadow-xl shadow-gold-500/10'
                    : 'border-white/10 bg-obsidian-900'
                }`}
              >
                {pkg.is_popular && (
                  <span className="absolute -top-3 right-6 rounded-full bg-gold-500 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-black">
                    {t.sections.popular}
                  </span>
                )}
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
                  {pkg.tier} • {pkg.duration}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-white">
                  {lang === 'hi' ? pkg.name_hi : pkg.name_en}
                </h3>
                <p className="mt-3 text-3xl font-bold text-gold-400">{formatINR(pkg.price)}</p>
                <p className="mt-2 text-sm text-neutral-400">
                  {lang === 'hi' ? pkg.description_hi : pkg.description_en}
                </p>

                <ul className="mt-6 flex-1 space-y-2.5 border-t border-white/10 pt-5 text-sm text-neutral-200">
                  {(pkg.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleBookClick(featuredService.id, pkg.id)}
                  className={`mt-6 w-full ${pkg.is_popular ? 'btn-gold' : 'btn-outline-gold'}`}
                >
                  {t.sections.bookThisPackage}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* WHY CHOOSE US + TESTIMONIALS */}
      <section className="border-t border-white/10 bg-obsidian-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 grid gap-6 md:grid-cols-3">
            <div className="card-luxury p-6">
              <ShieldCheck className="h-8 w-8 text-gold-400" />
              <h3 className="mt-4 font-serif text-lg font-semibold text-white">
                {lang === 'hi' ? 'निजी और सुरक्षित क्लाउड गैलरी' : 'Private Encrypted Client Galleries'}
              </h3>
              <p className="mt-2 text-sm text-neutral-400">
                {lang === 'hi'
                  ? 'आपकी फोटो और वीडियो केवल आपके लॉगिन से ही देखी और डाउनलोड की जा सकती हैं।'
                  : 'Your event photos and 4K videos are strictly private—accessible only from your authenticated customer portal.'}
              </p>
            </div>
            <div className="card-luxury p-6">
              <Award className="h-8 w-8 text-gold-400" />
              <h3 className="mt-4 font-serif text-lg font-semibold text-white">
                {lang === 'hi' ? 'पारदर्शी UPI बुकिंग प्रक्रिया' : 'Transparent UPI Booking Workflow'}
              </h3>
              <p className="mt-2 text-sm text-neutral-400">
                {lang === 'hi'
                  ? 'प्रत्येक बुकिंग पर यूनिक बुकिंग आईडी और एडमिन द्वारा सत्यापित सुरक्षित भुगतान।'
                  : 'Instant unique Booking ID, advance UPI payment, and manual studio verification for complete peace of mind.'}
              </p>
            </div>
            <div className="card-luxury p-6">
              <Camera className="h-8 w-8 text-gold-400" />
              <h3 className="mt-4 font-serif text-lg font-semibold text-white">
                {lang === 'hi' ? 'सिनेमा-ग्रेड उपकरण और टीम' : 'Cinema-Grade Gear & Creative Team'}
              </h3>
              <p className="mt-2 text-sm text-neutral-400">
                {lang === 'hi'
                  ? 'फुल-फ्रेम मिररलेस कैमरे, गिम्बल, ड्रोन और अनुभवी स्टोरीटेलिंग टीम।'
                  : 'Full-frame mirrorless cameras, prime lenses, licensed aerial drones, and seasoned visual storytellers.'}
              </p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              {t.sections.testimonialsTag}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
              {t.sections.testimonialsTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <div key={item.id} className="card-luxury flex flex-col justify-between p-6">
                <div>
                  <div className="flex gap-1 text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-gold-400" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-neutral-300">
                    “{lang === 'hi' ? item.quote_hi : item.quote_en}”
                  </p>
                </div>
                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="font-serif text-base font-semibold text-white">{item.name}</p>
                  <p className="text-xs text-gold-400">
                    {lang === 'hi' ? item.event_hi : item.event_en}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-gold-500/30 bg-gradient-to-br from-obsidian-900 via-obsidian-950 to-gold-950/20 p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                {t.sections.contactTag}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
                {t.sections.contactTitle}
              </h2>
              <p className="mt-3 text-sm text-neutral-400">
                {lang === 'hi'
                  ? 'अपनी शादी, प्री-वेडिंग या इवेंट की तारीख सुरक्षित करने के लिए आज ही ऑनलाइन बुक करें या व्हाट्सएप पर बात करें।'
                  : 'Reserve your date online in minutes or speak directly with our studio coordinator on WhatsApp or phone.'}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => handleBookClick()} className="btn-gold">
                  {t.hero.ctaBook}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-5 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.footer.whatsappChat}
                </a>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-white/10 bg-obsidian-950/80 p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-neutral-500">Studio Address</p>
                  <p className="text-sm text-white">
                    {lang === 'hi' ? settings.address_hi : settings.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-neutral-500">Phone</p>
                  <a href={`tel:${settings.phone}`} className="text-sm text-white hover:text-gold-400">
                    {settings.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-neutral-500">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-sm text-white hover:text-gold-400">
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BookingModal
        isOpen={bookingModal.open}
        onClose={() => setBookingModal({ open: false, serviceId: '', packageId: '' })}
        services={services}
        initialServiceId={bookingModal.serviceId}
        initialPackageId={bookingModal.packageId}
      />
    </div>
  );
}
