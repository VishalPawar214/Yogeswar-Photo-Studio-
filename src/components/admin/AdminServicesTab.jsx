import React, { useState, useEffect } from 'react';
import { Save, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function AdminServicesTab({ services = [], onRefresh }) {
  const [expandedId, setExpandedId] = useState(services[0]?.id || '');
  const [serviceDrafts, setServiceDrafts] = useState({});
  const [pkgDrafts, setPkgDrafts] = useState({});
  const [savingKey, setSavingKey] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!expandedId && services.length > 0) {
      setExpandedId(services[0].id);
    }
  }, [services, expandedId]);

  const getServiceDraft = (svc) =>
    serviceDrafts[svc.id] || {
      name_en: svc.name_en,
      name_hi: svc.name_hi,
      description_en: svc.description_en,
      description_hi: svc.description_hi,
      cover_image_url: svc.cover_image_url || '',
      is_active: svc.is_active,
    };

  const setServiceField = (svc, field, value) => {
    const base = getServiceDraft(svc);
    setServiceDrafts((prev) => ({
      ...prev,
      [svc.id]: { ...base, [field]: value },
    }));
  };

  const getPkgDraft = (pkg) =>
    pkgDrafts[pkg.id] || {
      name_en: pkg.name_en,
      name_hi: pkg.name_hi,
      price: pkg.price,
      duration: pkg.duration,
      description_en: pkg.description_en || '',
      description_hi: pkg.description_hi || '',
      featuresText: Array.isArray(pkg.features) ? pkg.features.join('\n') : '',
      is_popular: pkg.is_popular,
      is_active: pkg.is_active,
    };

  const setPkgField = (pkg, field, value) => {
    const base = getPkgDraft(pkg);
    setPkgDrafts((prev) => ({
      ...prev,
      [pkg.id]: { ...base, [field]: value },
    }));
  };

  const handleSaveService = async (svc) => {
    const draft = getServiceDraft(svc);
    setSavingKey(`svc-${svc.id}`);
    setToast('');
    try {
      const { error } = await supabase
        .from('services')
        .update({
          name_en: draft.name_en.trim(),
          name_hi: draft.name_hi.trim(),
          description_en: draft.description_en.trim(),
          description_hi: draft.description_hi.trim(),
          cover_image_url: draft.cover_image_url.trim(),
          is_active: draft.is_active,
        })
        .eq('id', svc.id);
      if (error) throw error;
      setToast(`Saved service "${draft.name_en}".`);
      await onRefresh();
    } catch (err) {
      alert(err.message || 'Failed to save service.');
    } finally {
      setSavingKey('');
    }
  };

  const handleSavePackage = async (pkg) => {
    const draft = getPkgDraft(pkg);
    const featuresArray = draft.featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    setSavingKey(`pkg-${pkg.id}`);
    setToast('');
    try {
      const { error } = await supabase
        .from('packages')
        .update({
          name_en: draft.name_en.trim(),
          name_hi: draft.name_hi.trim(),
          price: Math.max(0, Number(draft.price) || 0),
          duration: draft.duration.trim(),
          description_en: draft.description_en.trim(),
          description_hi: draft.description_hi.trim(),
          features: featuresArray,
          is_popular: draft.is_popular,
          is_active: draft.is_active,
        })
        .eq('id', pkg.id);
      if (error) throw error;
      setToast(`Updated ${pkg.tier} package "${draft.name_en}" (₹${draft.price}).`);
      await onRefresh();
    } catch (err) {
      alert(err.message || 'Failed to update package.');
    } finally {
      setSavingKey('');
    }
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {services.map((svc, idx) => {
        const isOpen = expandedId === svc.id;
        const sDraft = getServiceDraft(svc);

        return (
          <div key={svc.id} className="card-luxury overflow-hidden">
            <button
              type="button"
              onClick={() => setExpandedId(isOpen ? '' : svc.id)}
              className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-white/5"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
                  #{idx + 1} • {svc.is_active ? 'Active' : 'Hidden'}
                </span>
                <h3 className="font-serif text-lg font-bold text-white">
                  {svc.name_en} <span className="text-sm font-normal text-neutral-400">({svc.name_hi})</span>
                </h3>
              </div>
              {isOpen ? (
                <ChevronUp className="h-5 w-5 text-gold-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-neutral-400" />
              )}
            </button>

            {isOpen && (
              <div className="space-y-6 border-t border-white/10 p-5">
                {/* Service Details Editor */}
                <div className="rounded-xl border border-white/10 bg-obsidian-950 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-serif text-sm font-semibold text-gold-400">
                      Service Information
                    </h4>
                    <label className="inline-flex items-center gap-2 text-xs text-neutral-300">
                      <input
                        type="checkbox"
                        checked={sDraft.is_active}
                        onChange={(e) => setServiceField(svc, 'is_active', e.target.checked)}
                        className="accent-gold-500"
                      />
                      Active on Website
                    </label>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="label-luxury">Service Name (EN)</label>
                      <input
                        type="text"
                        value={sDraft.name_en}
                        onChange={(e) => setServiceField(svc, 'name_en', e.target.value)}
                        className="input-luxury !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label-luxury">Service Name (HI)</label>
                      <input
                        type="text"
                        value={sDraft.name_hi}
                        onChange={(e) => setServiceField(svc, 'name_hi', e.target.value)}
                        className="input-luxury !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label-luxury">Description (EN)</label>
                      <textarea
                        rows={2}
                        value={sDraft.description_en}
                        onChange={(e) => setServiceField(svc, 'description_en', e.target.value)}
                        className="input-luxury !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label-luxury">Description (HI)</label>
                      <textarea
                        rows={2}
                        value={sDraft.description_hi}
                        onChange={(e) => setServiceField(svc, 'description_hi', e.target.value)}
                        className="input-luxury !py-2 !text-xs"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-luxury">Cover Image URL</label>
                      <input
                        type="url"
                        value={sDraft.cover_image_url}
                        onChange={(e) => setServiceField(svc, 'cover_image_url', e.target.value)}
                        className="input-luxury !py-2 !text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={savingKey === `svc-${svc.id}`}
                    onClick={() => handleSaveService(svc)}
                    className="btn-outline-gold mt-3 !py-1.5 !px-4 !text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingKey === `svc-${svc.id}` ? 'Saving...' : 'Save Service'}
                  </button>
                </div>

                {/* 3 Editable Packages */}
                <div>
                  <h4 className="mb-3 font-serif text-sm font-semibold text-gold-400">
                    3 Configurable Packages (Silver / Gold / Royal)
                  </h4>
                  <div className="grid gap-4 lg:grid-cols-3">
                    {(svc.packages || []).map((pkg) => {
                      const pDraft = getPkgDraft(pkg);
                      return (
                        <div
                          key={pkg.id}
                          className="rounded-xl border border-white/10 bg-obsidian-950 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded bg-gold-500/15 px-2 py-0.5 text-xs font-bold uppercase text-gold-300">
                              {pkg.tier} Tier
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300">
                              <input
                                type="checkbox"
                                checked={pDraft.is_popular}
                                onChange={(e) => setPkgField(pkg, 'is_popular', e.target.checked)}
                                className="accent-gold-500"
                              />
                              Popular Badge
                            </label>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="label-luxury">Name (EN)</label>
                              <input
                                type="text"
                                value={pDraft.name_en}
                                onChange={(e) => setPkgField(pkg, 'name_en', e.target.value)}
                                className="input-luxury !py-1.5 !text-xs"
                              />
                            </div>
                            <div>
                              <label className="label-luxury">Name (HI)</label>
                              <input
                                type="text"
                                value={pDraft.name_hi}
                                onChange={(e) => setPkgField(pkg, 'name_hi', e.target.value)}
                                className="input-luxury !py-1.5 !text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="label-luxury">Price (₹ INR)</label>
                              <input
                                type="number"
                                min={0}
                                value={pDraft.price}
                                onChange={(e) => setPkgField(pkg, 'price', e.target.value)}
                                className="input-luxury !py-1.5 !text-xs font-semibold text-gold-300"
                              />
                            </div>
                            <div>
                              <label className="label-luxury">Duration</label>
                              <input
                                type="text"
                                value={pDraft.duration}
                                onChange={(e) => setPkgField(pkg, 'duration', e.target.value)}
                                className="input-luxury !py-1.5 !text-xs"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="label-luxury">Description (EN)</label>
                            <input
                              type="text"
                              value={pDraft.description_en}
                              onChange={(e) => setPkgField(pkg, 'description_en', e.target.value)}
                              className="input-luxury !py-1.5 !text-xs"
                            />
                          </div>

                          <div>
                            <label className="label-luxury">
                              Deliverables / Features (1 per line)
                            </label>
                            <textarea
                              rows={4}
                              value={pDraft.featuresText}
                              onChange={(e) => setPkgField(pkg, 'featuresText', e.target.value)}
                              className="input-luxury !py-1.5 !text-xs"
                            />
                          </div>

                          <button
                            type="button"
                            disabled={savingKey === `pkg-${pkg.id}`}
                            onClick={() => handleSavePackage(pkg)}
                            className="btn-gold w-full !py-2 !text-xs"
                          >
                            <Save className="h-3.5 w-3.5" />
                            {savingKey === `pkg-${pkg.id}` ? 'Saving...' : `Save ${pkg.tier}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
