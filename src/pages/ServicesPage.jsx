import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Check, Sparkles, Camera } from 'lucide-react';
import { useServices } from '../hooks/useServices';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useStudioSettings } from '../context/StudioSettingsContext';
import { formatINR } from '../lib/utils';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingModal from '../components/BookingModal';

export default function ServicesPage() {
  const { services, loading, error } = useServices();
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const { settings } = useStudioSettings();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [bookingModal, setBookingModal] = useState({
    open: false,
    serviceId: '',
    packageId: '',
  });

  const filtered = services.filter((svc) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      svc.name_en.toLowerCase().includes(q) ||
      svc.name_hi.toLowerCase().includes(q) ||
      svc.description_en.toLowerCase().includes(q)
    );
  });

  const handleBookPackage = (serviceId, packageId) => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/services' } } });
      return;
    }
    setBookingModal({ open: true, serviceId, packageId });
  };

  return (
    <div className="min-h-screen bg-obsidian-950 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              <Sparkles className="h-3.5 w-3.5" />
              {t.sections.servicesTag}
            </span>
            <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-5xl">
              {t.sections.servicesTitle}
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-neutral-400">
              {t.sections.servicesSub} ({settings.advance_percentage}% advance payment via UPI to
              reserve your date.)
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-neutral-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'hi' ? 'सेवा खोजें (जैसे शादी, ड्रोन...)' : 'Search services (e.g., Wedding, Drone)...'}
              className="input-luxury pl-10"
            />
          </div>
        </div>

        {loading && <LoadingSpinner label="Loading photography services & packages..." />}

        {error && (
          <div className="mt-8 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
            {error}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-obsidian-900 p-10 text-center text-neutral-400">
            No matching photography services found.
          </div>
        )}

        {/* Services & 3 Packages List */}
        <div className="mt-10 space-y-14">
          {filtered.map((svc, idx) => (
            <section
              key={svc.id}
              id={svc.slug}
              className="scroll-mt-24 rounded-3xl border border-white/10 bg-obsidian-900/60 p-6 sm:p-8"
            >
              <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian-950 lg:col-span-4">
                  {svc.cover_image_url ? (
                    <img
                      src={svc.cover_image_url}
                      alt={svc.name_en}
                      className="h-56 w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center text-gold-500/40">
                      <Camera className="h-12 w-12" />
                    </div>
                  )}
                </div>

                <div className="lg:col-span-8">
                  <span className="text-xs font-semibold uppercase tracking-widest text-gold-400">
                    Service {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
                    {lang === 'hi' ? svc.name_hi : svc.name_en}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                    {lang === 'hi' ? svc.description_hi : svc.description_en}
                  </p>
                </div>
              </div>

              {/* 3 Packages Grid */}
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {(svc.packages || []).map((pkg) => {
                  const advAmount = Math.ceil(
                    (pkg.price * (settings.advance_percentage || 30)) / 100
                  );
                  return (
                    <div
                      key={pkg.id}
                      className={`relative flex flex-col rounded-2xl border p-5 ${
                        pkg.is_popular
                          ? 'border-gold-500/80 bg-gradient-to-b from-gold-500/10 to-obsidian-950'
                          : 'border-white/10 bg-obsidian-950/90'
                      }`}
                    >
                      {pkg.is_popular && (
                        <span className="absolute -top-2.5 right-4 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                          {t.sections.popular}
                        </span>
                      )}

                      <div className="flex items-center justify-between text-xs text-gold-400">
                        <span className="font-semibold uppercase tracking-wider">{pkg.tier}</span>
                        <span className="text-neutral-400">{pkg.duration}</span>
                      </div>

                      <h3 className="mt-1 font-serif text-xl font-bold text-white">
                        {lang === 'hi' ? pkg.name_hi : pkg.name_en}
                      </h3>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-gold-400">
                          {formatINR(pkg.price)}
                        </span>
                        <span className="text-xs text-neutral-500">
                          (Advance: {formatINR(advAmount)})
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-neutral-400">
                        {lang === 'hi' ? pkg.description_hi : pkg.description_en}
                      </p>

                      <ul className="mt-4 flex-1 space-y-2 border-t border-white/10 pt-4 text-xs text-neutral-200">
                        {(pkg.features || []).map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => handleBookPackage(svc.id, pkg.id)}
                        className={`mt-5 w-full ${
                          pkg.is_popular ? 'btn-gold' : 'btn-outline-gold'
                        } !py-2 !text-xs`}
                      >
                        {t.sections.bookThisPackage}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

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
