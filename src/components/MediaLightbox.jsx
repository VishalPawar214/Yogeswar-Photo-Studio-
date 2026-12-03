import React from 'react';
import { X, Download } from 'lucide-react';

export default function MediaLightbox({ item, onClose }) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-obsidian-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="truncate pr-4">
            <p className="truncate text-sm font-medium text-white">
              {item.caption || item.file_name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {item.signedUrl && (
              <a
                href={item.signedUrl}
                download={item.file_name}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold !py-1.5 !px-3 !text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-black p-4">
          {item.media_type === 'video' ? (
            <video
              src={item.signedUrl}
              controls
              autoPlay
              className="max-h-[76vh] max-w-full rounded-lg"
            />
          ) : (
            <img
              src={item.signedUrl}
              alt={item.caption || item.file_name}
              className="max-h-[76vh] max-w-full rounded-lg object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}
