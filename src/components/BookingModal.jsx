import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, MapPin, Phone, FileText, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useStudioSettings } from '../context/StudioSettingsContext';
import { formatINR } from '../lib/utils';

export default function BookingModal({
  isOpen,
  onClose,
  services = [],
  initialServiceId = '',
  initialPackageId = '',
  onSuccess,
}) {
  const { user, profile } = useAuth();
  const { lang, t } = useLanguage();
  const { settings } = useStudioSettings();
  const navigate = useNavigate();

  const [serviceId, setServiceId] = useState(initialServiceId);
  const [packageId, setPackageId] = useState(initialPackageId);
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('10:00 AM');
  const [eventLocation, setEventLocation] = useState('');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const svc = services.find((s) => s.id === initialServiceId) || services[0];
    if (svc) {
      setServiceId(svc.id);
      const pkg =
        svc.packages?.find((p) => p.id === initialPackageId) || svc.packages?.[0];
      setPackageId(pkg ? pkg.id : '');
    }
    if (profile?.phone) setCustomerPhone(profile.phone);
  }, [isOpen, initialServiceId, initialPackageId, services, profile]);

  if (!isOpen) return null;

  const selectedService = services.find((s) => s.id === serviceId);
  const availablePackages = selectedService?.packages || [];
  const selectedPackage = availablePackages.find((p) => p.id === packageId);

  const totalAmount = selectedPackage?.price || 0;
  const advPct = settings.advance_percentage || 30;
  const advanceAmount = Math.ceil((totalAmount * advPct) / 100);

  const handleServiceChange = (newSvcId) => {
    setServiceId(newSvcId);
    const svc = services.find((s) => s.id === newSvcId);
    setPackageId(svc?.packages?.[0]?.id || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!serviceId || !packageId) {
      setError('Please select a service and package.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data, error: insertError } = await supabase
        .from('bookings')
        .insert({
          customer_id: user.id,
          service_id: serviceId,
          package_id: packageId,
          event_date: eventDate,
          event_time: eventTime,
          event_location: eventLocation.trim(),
          customer_phone: customerPhone.trim(),
          notes: notes.trim(),
        })
        .select('id, booking_code')
        .single();

      if (insertError) throw insertError;

      if (onSuccess) onSuccess(data);
      onClose();
      navigate(`/dashboard/bookings/${data.id}`);
    } catch (err) {
      setError(err.message || 'Could not create booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const todayISO = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gold-500/30 bg-obsidian-900 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-2 text-gold-400">
          <Sparkles className="h-5 w-5" />
          <h2 className="font-serif text-2xl font-bold text-white">{t.booking.modalTitle}</h2>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-luxury">{t.booking.selectService}</label>
              <select
                value={serviceId}
                onChange={(e) => handleServiceChange(e.target.value)}
                className="input-luxury"
                required
              >
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {lang === 'hi' ? svc.name_hi : svc.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-luxury">{t.booking.selectPackage}</label>
              <select
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                className="input-luxury"
                required
              >
                {availablePackages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.tier} — {lang === 'hi' ? pkg.name_hi : pkg.name_en} ({formatINR(pkg.price)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-luxury flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-gold-400" />
                {t.booking.eventDate}
              </label>
              <input
                type="date"
                min={todayISO}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="input-luxury"
                required
              />
            </div>

            <div>
              <label className="label-luxury">{t.booking.eventTime}</label>
              <input
                type="text"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                placeholder="e.g., 10:00 AM"
                className="input-luxury"
                required
              />
            </div>
          </div>

          <div>
            <label className="label-luxury flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold-400" />
              {t.booking.eventLocation}
            </label>
            <input
              type="text"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="Venue Name, Area, City"
              className="input-luxury"
              required
            />
          </div>

          <div>
            <label className="label-luxury flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-gold-400" />
              {t.booking.phone}
            </label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="input-luxury"
              required
            />
          </div>

          <div>
            <label className="label-luxury flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-gold-400" />
              {t.booking.notes}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Number of guests, ceremony schedule, outfit themes, or special requests..."
              className="input-luxury"
            />
          </div>

          {/* Price Summary */}
          <div className="rounded-xl border border-gold-500/30 bg-gold-500/5 p-4">
            <div className="flex items-center justify-between text-sm text-neutral-300">
              <span>{t.booking.totalPrice}</span>
              <span className="font-semibold text-white">{formatINR(totalAmount)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-sm">
              <span className="text-gold-300">
                {t.booking.advanceRequired} ({advPct}%)
              </span>
              <span className="text-lg font-bold text-gold-400">{formatINR(advanceAmount)}</span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-gold w-full py-3">
            {submitting ? 'Creating Booking...' : t.booking.confirmBooking}
          </button>
        </form>
      </div>
    </div>
  );
}
