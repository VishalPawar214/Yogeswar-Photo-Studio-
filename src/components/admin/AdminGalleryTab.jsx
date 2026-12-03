import React, { useState, useEffect, useCallback } from 'react';
import { Upload, Trash2, Play, Images, CheckCircle2, Film, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { sanitizeFileName, formatFileSize } from '../../lib/utils';
import MediaLightbox from '../MediaLightbox';

export default function AdminGalleryTab({
  bookings = [],
  preselectedBookingId = '',
  onRefreshParent,
}) {
  const { user } = useAuth();
  const [selectedBookingId, setSelectedBookingId] = useState(
    preselectedBookingId || bookings[0]?.id || ''
  );
  const [files, setFiles] = useState([]);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [lightboxItem, setLightboxItem] = useState(null);

  useEffect(() => {
    if (preselectedBookingId) {
      setSelectedBookingId(preselectedBookingId);
    } else if (!selectedBookingId && bookings.length > 0) {
      setSelectedBookingId(bookings[0].id);
    }
  }, [preselectedBookingId, bookings, selectedBookingId]);

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId);

  const loadGallery = useCallback(async () => {
    if (!selectedBookingId) {
      setItems([]);
      return;
    }
    setLoadingItems(true);
    try {
      const { data, error } = await supabase
        .from('gallery_items')
        .select('*')
        .eq('booking_id', selectedBookingId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const withUrls = await Promise.all(
        (data || []).map(async (row) => {
          const { data: signed } = await supabase.storage
            .from('customer-galleries')
            .createSignedUrl(row.file_path, 3600);
          return { ...row, signedUrl: signed?.signedUrl || '' };
        })
      );
      setItems(withUrls);
    } catch (err) {
      console.error('Error loading booking gallery:', err);
    } finally {
      setLoadingItems(false);
    }
  }, [selectedBookingId]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleUpload = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!selectedBooking) {
      setErrorMsg('Please select a booking first.');
      return;
    }
    if (!files.length) {
      setErrorMsg('Please choose one or more photos or videos to upload.');
      return;
    }

    setUploading(true);
    try {
      let uploadedCount = 0;

      for (const file of files) {
        const isVideo = file.type.startsWith('video/');
        const mediaType = isVideo ? 'video' : 'photo';

        // Folder structure strictly matches Storage RLS: {customer_id}/{booking_id}/{filename}
        const storagePath = `${selectedBooking.customer_id}/${selectedBooking.id}/${Date.now()}-${sanitizeFileName(
          file.name
        )}`;

        const { error: uploadErr } = await supabase.storage
          .from('customer-galleries')
          .upload(storagePath, file, { upsert: false });

        if (uploadErr) throw uploadErr;

        const { error: dbErr } = await supabase.from('gallery_items').insert({
          booking_id: selectedBooking.id,
          customer_id: selectedBooking.customer_id,
          file_path: storagePath,
          file_name: file.name,
          media_type: mediaType,
          mime_type: file.type,
          file_size: file.size,
          caption: caption.trim(),
          uploaded_by: user.id,
        });

        if (dbErr) throw dbErr;
        uploadedCount += 1;
      }

      setFiles([]);
      setCaption('');
      setStatusMsg(
        `Successfully uploaded ${uploadedCount} file(s) to ${selectedBooking.booking_code}'s private gallery.`
      );
      await loadGallery();
      if (onRefreshParent) onRefreshParent();
    } catch (err) {
      setErrorMsg(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.file_name}" from this customer's private gallery?`)) return;
    try {
      await supabase.storage.from('customer-galleries').remove([item.file_path]);
      const { error } = await supabase.from('gallery_items').delete().eq('id', item.id);
      if (error) throw error;
      await loadGallery();
      if (onRefreshParent) onRefreshParent();
    } catch (err) {
      alert(err.message || 'Could not delete file.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Booking Selector & Upload Form */}
      <div className="card-luxury p-6">
        <h3 className="font-serif text-xl font-bold text-white">
          Upload Photos & Videos to Private Customer Gallery
        </h3>
        <p className="mt-1 text-xs text-neutral-400">
          Files uploaded here are stored in the private <code>customer-galleries</code> bucket and
          can only be accessed by this booking&apos;s customer and studio admins.
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        <form onSubmit={handleUpload} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label-luxury">Select Booking</label>
              <select
                value={selectedBookingId}
                onChange={(e) => setSelectedBookingId(e.target.value)}
                className="input-luxury"
                required
              >
                {bookings.length === 0 && <option value="">No bookings available</option>}
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.booking_code} — {b.customer?.full_name || b.customer?.email} (
                    {b.service?.name_en})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-luxury">Optional Caption / Album Label</label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g., Haldi Highlights, 4K Teaser Film..."
                className="input-luxury"
              />
            </div>
          </div>

          <div>
            <label className="label-luxury">
              Select Photos (JPG, PNG, WEBP) or Videos (MP4, MOV, WEBM)
            </label>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="block w-full cursor-pointer rounded-lg border border-white/15 bg-obsidian-950 text-xs text-neutral-300 file:mr-4 file:border-0 file:bg-gold-500 file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-black hover:file:brightness-110"
            />
            {files.length > 0 && (
              <p className="mt-2 text-xs text-gold-300">
                Selected {files.length} file(s):{' '}
                {files.map((f) => `${f.name} (${formatFileSize(f.size)})`).join(', ')}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={uploading || !selectedBookingId}
            className="btn-gold"
          >
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading Media...' : 'Upload to Customer Private Gallery'}
          </button>
        </form>
      </div>

      {/* Existing Media Grid */}
      <div className="card-luxury p-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Images className="h-5 w-5 text-gold-400" />
            <h3 className="font-serif text-lg font-bold text-white">
              Uploaded Gallery Items{' '}
              {selectedBooking ? `for ${selectedBooking.booking_code}` : ''}
            </h3>
          </div>
          <span className="text-xs text-neutral-400">{items.length} files</span>
        </div>

        {loadingItems ? (
          <p className="py-10 text-center text-sm text-neutral-400">Loading private gallery...</p>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">
            No photos or videos uploaded for this booking yet.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-obsidian-950"
              >
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="relative block aspect-square w-full bg-black"
                >
                  {item.media_type === 'video' ? (
                    <div className="relative flex h-full w-full items-center justify-center bg-obsidian-900">
                      <video
                        src={item.signedUrl}
                        className="h-full w-full object-cover opacity-75"
                        muted
                      />
                      <div className="absolute flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-black">
                        <Play className="ml-0.5 h-4 w-4 fill-black" />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={item.signedUrl}
                      alt={item.caption || item.file_name}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-[10px] uppercase text-gold-300">
                    {item.media_type === 'video' ? (
                      <Film className="h-3 w-3" />
                    ) : (
                      <ImageIcon className="h-3 w-3" />
                    )}
                    {item.media_type}
                  </span>
                </button>
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">
                      {item.caption || item.file_name}
                    </p>
                    <p className="text-[10px] text-neutral-500">
                      {formatFileSize(item.file_size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="rounded-md p-1.5 text-rose-400 hover:bg-rose-500/15"
                    title="Delete file"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <MediaLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </div>
  );
}
