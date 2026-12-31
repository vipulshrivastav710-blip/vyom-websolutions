"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Trash2, Upload } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export function ImageUploader({
  urls,
  onChange,
}: {
  urls: string[];
  onChange: (next: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Only JPEG, PNG, and WebP images are permitted (SVG disabled for security).");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image exceeds the 5 MB upload limit.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase storage is not configured.");
      return;
    }

    const ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg";
    const fileName = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

    setUploading(true);
    const { error: uploadError } = await supabase.storage
      .from("project-media")
      .upload(fileName, file, {
        contentType: file.type,
        cacheControl: "86400",
        upsert: false,
      });

    if (uploadError) {
      setUploading(false);
      setError(uploadError.message);
      return;
    }

    const { data } = supabase.storage
      .from("project-media")
      .getPublicUrl(fileName);

    setUploading(false);
    if (data?.publicUrl) {
      onChange([...urls, data.publicUrl]);
    }
  }

  function removeUrl(index: number) {
    onChange(urls.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 transition-colors hover:bg-slate-50">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-electric-600" />
              <span>Uploading…</span>
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 text-electric-600" />
              <span>Upload Screenshot</span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
        <span className="text-xs text-slate-500">
          JPEG, PNG, or WebP · Max 5 MB each
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {urls.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {urls.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Project screenshot ${idx + 1}`}
                className="h-28 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeUrl(idx)}
                aria-label="Remove image"
                className="absolute right-2 top-2 rounded-lg bg-navy-950/80 p-1.5 text-white opacity-90 hover:bg-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
