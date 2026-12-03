import React, { useState, useEffect } from 'react';
import { Save, Upload, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useStudioSettings } from '../../context/StudioSettingsContext';
import { sanitizeFileName } from '../../lib/utils';

export default function AdminSettingsTab() {
  const { settings, refreshSettings } = useStudioSettings();
  const [form, setForm] = useState(settings);
  const [qrFile, setQrFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');

    try {
      let qrUrl = form.upi_qr_url || '';

      if (qrFile) {
        const path = `upi-qr/${Date.now()}-${sanitizeFileName(qrFile.name)}`;
        const { error: uploadErr } = await supabase.storage
          .from('studio-assets')
          .upload(path, qrFile, { upsert: true });
        if (uploadErr) throw uploadErr;

        const { data: pubData } = supabase.storage.from('studio-assets').getPublicUrl(path);
        qrUrl = pubData.publicUrl;
      }

      const { error: updateErr } = await supabase
        .from('studio_settings')
        .upsert({
          id: 1,
          studio_name: form.studio_name.trim(),
          tagline: form.tagline.trim(),
          tagline_hi: form.tagline_hi.trim(),
          phone: form.phone.trim(),
          whatsapp_number: form.whatsapp_number.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          address_hi: form.address_hi.trim(),
          instagram_url: form.instagram_url.trim(),
          youtube_url: form.youtube_url.trim(),
          facebook_url: form.facebook_url.trim(),
          upi_id: form.upi_id.trim(),
          upi_payee_name: form.upi_payee_name.trim(),
          upi_qr_url: qrUrl,
          advance_percentage: Math.min(100, Math.max(1, Number(form.advance_percentage) || 30)),
        });

      if (updateErr) throw updateErr;

      setQrFile(null);
      await refreshSettings();
      setMsg('Studio settings & UPI configuration saved successfully.');
    } catch (error) {
      setErr(error.message || 'Could not save studio settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {err && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
          {err}
        </div>
      )}
      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Brand & Contact */}
      <div className="card-luxury p-6">
        <h3 className="font-serif text-lg font-bold text-gold-400">
          Studio Identity & Contact Information
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label-luxury">Studio Name</label>
            <input
              type="text"
              value={form.studio_name || ''}
              onChange={(e) => handleChange('studio_name', e.target.value)}
              className="input-luxury"
              required
            />
          </div>
          <div>
            <label className="label-luxury">Contact Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => handleChange('email', e.target.value)}
              className="input-luxury"
              required
            />
          </div>
          <div>
            <label className="label-luxury">Tagline (English)</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => handleChange('tagline', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Tagline (Hindi)</label>
            <input
              type="text"
              value={form.tagline_hi || ''}
              onChange={(e) => handleChange('tagline_hi', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Phone Number</label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">WhatsApp Number (with country code, e.g. 919876543210)</label>
            <input
              type="text"
              value={form.whatsapp_number || ''}
              onChange={(e) => handleChange('whatsapp_number', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Studio Address (English)</label>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => handleChange('address', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Studio Address (Hindi)</label>
            <input
              type="text"
              value={form.address_hi || ''}
              onChange={(e) => handleChange('address_hi', e.target.value)}
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="card-luxury p-6">
        <h3 className="font-serif text-lg font-bold text-gold-400">Social Media Links</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="label-luxury">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url || ''}
              onChange={(e) => handleChange('instagram_url', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">YouTube URL</label>
            <input
              type="url"
              value={form.youtube_url || ''}
              onChange={(e) => handleChange('youtube_url', e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url || ''}
              onChange={(e) => handleChange('facebook_url', e.target.value)}
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {/* UPI Payment Configuration */}
      <div className="card-luxury p-6">
        <h3 className="font-serif text-lg font-bold text-gold-400">
          UPI Payment & Advance Configuration
        </h3>
        <div className="mt-4 grid gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">UPI ID</label>
                <input
                  type="text"
                  value={form.upi_id || ''}
                  onChange={(e) => handleChange('upi_id', e.target.value)}
                  placeholder="yourstudio@okhdfcbank"
                  className="input-luxury font-mono"
                  required
                />
              </div>
              <div>
                <label className="label-luxury">UPI Payee / Studio Name</label>
                <input
                  type="text"
                  value={form.upi_payee_name || ''}
                  onChange={(e) => handleChange('upi_payee_name', e.target.value)}
                  className="input-luxury"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">Advance Payment Percentage (%)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.advance_percentage || 30}
                  onChange={(e) => handleChange('advance_percentage', e.target.value)}
                  className="input-luxury"
                  required
                />
              </div>
              <div>
                <label className="label-luxury">Upload Custom UPI QR Image (Optional)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setQrFile(e.target.files?.[0] || null)}
                  className="block w-full cursor-pointer rounded-lg border border-white/15 bg-obsidian-950 text-xs text-neutral-300 file:mr-3 file:border-0 file:bg-gold-500 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-black"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-obsidian-950 p-4 md:col-span-4">
            <p className="mb-2 text-[11px] uppercase tracking-wider text-neutral-400">
              Current Uploaded QR
            </p>
            {form.upi_qr_url ? (
              <img
                src={form.upi_qr_url}
                alt="Uploaded Studio UPI QR"
                className="h-36 w-36 rounded-lg bg-white p-1.5 object-contain"
              />
            ) : (
              <div className="flex h-36 w-36 flex-col items-center justify-center rounded-lg border border-dashed border-white/20 text-center text-[11px] text-neutral-500 p-2">
                <Upload className="mb-1 h-5 w-5 text-gold-500/60" />
                Auto-generated from UPI ID until QR image uploaded
              </div>
            )}
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-gold px-8 py-3">
        <Save className="h-4 w-4" />
        {saving ? 'Saving Settings...' : 'Save All Studio Settings'}
      </button>
    </form>
  );
}
