"use client";

import React, { useEffect, useState } from "react";
import { Save, ExternalLink } from "lucide-react";

interface SeoRow {
  page_key: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  canonical_url: string;
}

export function SeoManager() {
  const [items, setItems] = useState<SeoRow[]>([]);
  const [selected, setSelected] = useState<SeoRow | null>(null);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/seo")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.items || []) as SeoRow[];
        setItems(list);
        if (list[0]) setSelected(list[0]);
      });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch("/api/seo", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      setSaved("SEO metadata saved.");
      setItems((prev) => prev.map((i) => (i.page_key === selected.page_key ? selected : i)));
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black text-[#006B35]">SEO &amp; Structured Data Management</h2>
        <div className="flex gap-3 text-xs font-bold">
          <a href="/sitemap.xml" target="_blank" className="text-[#006B35] inline-flex items-center gap-1 hover:underline">
            sitemap.xml <ExternalLink className="w-3 h-3" />
          </a>
          <a href="/robots.txt" target="_blank" className="text-[#006B35] inline-flex items-center gap-1 hover:underline">
            robots.txt <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.page_key}
            type="button"
            onClick={() => {
              setSelected(item);
              setSaved("");
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase border cursor-pointer ${
              selected?.page_key === item.page_key
                ? "bg-[#006B35] text-white border-[#006B35]"
                : "bg-white text-gray-700 border-gray-200"
            }`}
          >
            {item.page_key}
          </button>
        ))}
      </div>

      {saved && <div className="p-2.5 rounded bg-green-50 text-[#006B35] text-xs font-bold">{saved}</div>}

      {selected && (
        <form onSubmit={save} className="space-y-3 max-w-2xl">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Meta Title</label>
            <input
              type="text"
              value={selected.meta_title}
              onChange={(e) => setSelected({ ...selected, meta_title: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Meta Description</label>
            <textarea
              rows={3}
              value={selected.meta_description}
              onChange={(e) => setSelected({ ...selected, meta_description: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Keywords</label>
            <input
              type="text"
              value={selected.meta_keywords}
              onChange={(e) => setSelected({ ...selected, meta_keywords: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Canonical URL</label>
            <input
              type="text"
              value={selected.canonical_url}
              onChange={(e) => setSelected({ ...selected, canonical_url: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-[#006B35] text-white text-xs font-bold px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save SEO Metadata
          </button>
        </form>
      )}
    </div>
  );
}
