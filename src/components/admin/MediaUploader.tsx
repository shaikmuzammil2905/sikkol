"use client";

import React, { useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";

export function MediaUploader({
  label,
  value,
  onChange,
  category = "general",
  accept = "image/*",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category?: string;
  accept?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        onChange(data.url);
      }
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-gray-700">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/... or URL"
          className="flex-1 min-w-[180px] border border-gray-300 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#00843D]"
        />
        <label className="bg-[#006B35] hover:bg-[#00843D] text-white text-xs font-bold px-3 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer shrink-0">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? "Uploading..." : "Upload"}
          <input type="file" accept={accept} onChange={handleFile} className="hidden" />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear"
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {value && !accept.startsWith("video") && (
        <img
          src={value}
          alt="Preview"
          className="h-24 w-40 object-cover rounded-lg border border-gray-200 bg-gray-50"
        />
      )}
    </div>
  );
}
