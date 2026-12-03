export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function sanitizeFileName(name = 'file') {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function buildUpiUri({ upiId, payeeName, amount, note }) {
  const params = new URLSearchParams({
    pa: upiId || '',
    pn: payeeName || 'Yogeswar Photography Studio',
    am: String(Number(amount || 0)),
    cu: 'INR',
    tn: note || 'Studio Booking Advance',
  });
  return `upi://pay?${params.toString()}`;
}

export function getQrFallbackUrl(upiUri) {
  // Generates a visual QR image directly from the UPI URI when admin has not uploaded a custom QR image yet
  return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=12&data=${encodeURIComponent(upiUri)}`;
}

export function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
