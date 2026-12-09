'use client';

import { useState, useRef } from 'react';
import { HIMALAYAN_IMAGE_PRESETS } from '@/data/mockData';

interface ImageUploadFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  categoryFilter?: 'room' | 'food' | 'trek';
}

export default function ImageUploadField({ value, onChange, label, categoryFilter }: ImageUploadFieldProps) {
  const [showPresets, setShowPresets] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const readAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') resolve(e.target.result);
        else reject(new Error('Could not read image file.'));
      };
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });

  const handleFileChange = async (file: File) => {
    setUploadError(null);
    setIsUploading(true);
    try {
      // Prefer server upload (stores a URL) so room content JSON stays small.
      // Falls back to data URL for local/demo mode when upload API is unavailable.
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/uploads', {
        method: 'POST',
        body: form,
        credentials: 'same-origin',
      });
      if (res.ok) {
        const data = (await res.json()) as { url?: string };
        if (data.url) {
          onChange(data.url);
          return;
        }
      }
      // Fallback: local data URL (works in demo/local mode).
      const dataUrl = await readAsDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      try {
        const dataUrl = await readAsDataUrl(file);
        onChange(dataUrl);
      } catch {
        setUploadError(err instanceof Error ? err.message : 'Could not upload image.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const filteredPresets = categoryFilter
    ? HIMALAYAN_IMAGE_PRESETS.filter(p => p.category === categoryFilter)
    : HIMALAYAN_IMAGE_PRESETS;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-xs font-bold text-stone-700">{label}</label>
        <button
          type="button"
          onClick={() => setShowPresets(!showPresets)}
          className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 underline"
        >
          {showPresets ? 'Close Presets' : '🏔️ Pick from Jageshwar Photos'}
        </button>
      </div>

      {/* Preset Picker Dropdown */}
      {showPresets && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
          <p className="text-[11px] text-emerald-900 font-medium">Select a high-resolution Himalayan photo preset:</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
            {filteredPresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onChange(preset.url);
                  setShowPresets(false);
                }}
                className="group relative rounded-lg overflow-hidden border border-emerald-200 text-left hover:ring-2 hover:ring-emerald-600 transition"
              >
                <img src={preset.url} alt={preset.label} className="w-full h-16 object-cover group-hover:scale-105 transition" />
                <span className="block text-[10px] font-medium p-1 bg-white truncate text-stone-800">
                  {preset.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons: Camera, Gallery, or Direct URL */}
      <div className="grid grid-cols-2 gap-2">
        {/* Direct Camera Button */}
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border-2 border-dashed border-emerald-700/40 bg-emerald-50/70 hover:bg-emerald-100 text-[#0B2B20] text-xs font-bold transition shadow-xs disabled:opacity-60"
        >
          <span>{isUploading ? '⏳' : '📷'}</span>
          <span>{isUploading ? 'Uploading...' : 'Take Photo (Camera)'}</span>
        </button>

        {/* Gallery / File Picker Button */}
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold transition shadow-xs disabled:opacity-60"
        >
          <span>🖼️</span>
          <span>Choose from Gallery</span>
        </button>
      </div>

      {uploadError && <p className="text-[11px] text-red-700">{uploadError}</p>}

      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFileChange(file);
          e.currentTarget.value = '';
        }}
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFileChange(file);
          e.currentTarget.value = '';
        }}
      />

      {/* Manual URL input fallback */}
      <div className="flex gap-2">
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste external image URL (https://...)"
          className="w-full text-xs p-2.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-700"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="px-2.5 py-1 text-xs text-red-600 hover:text-red-800 font-bold border border-red-200 rounded-lg hover:bg-red-50"
            title="Clear image"
          >
            ✕
          </button>
        )}
      </div>

      {/* Image Preview */}
      {value && (
        <div className="relative mt-2 rounded-xl overflow-hidden border border-stone-200 shadow-xs max-w-sm">
          <img src={value} alt="Preview" className="w-full h-36 object-cover" />
          <div className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-xs">
            {isUploading ? 'Uploading...' : 'Image ready'}
          </div>
        </div>
      )}
    </div>
  );
}
