"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";

interface PageRow {
  slug: string;
  title: string;
  title_te: string;
  content: string;
  seo_title: string;
  seo_description: string;
}

export function ContentManager() {
  const [pages, setPages] = useState<PageRow[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("about-us");
  const [form, setForm] = useState<PageRow | null>(null);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/pages")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.items || []) as PageRow[];
        setPages(list);
        const found = list.find((p) => p.slug === "about-us") || list[0];
        if (found) {
          setSelectedSlug(found.slug);
          setForm(found);
        }
      });
  }, []);

  const selectPage = (slug: string) => {
    setSelectedSlug(slug);
    const found = pages.find((p) => p.slug === slug);
    if (found) setForm(found);
    setSavedMsg("");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const res = await fetch("/api/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const d = await res.json();
      setPages((prev) => prev.map((p) => (p.slug === form.slug ? d.item : p)));
      setSavedMsg("Page updated successfully and live on website.");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <h2 className="text-lg font-black text-[#006B35]">Informational &amp; Policy Pages</h2>

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => selectPage(p.slug)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              selectedSlug === p.slug
                ? "bg-[#006B35] text-white border-[#006B35]"
                : "bg-white text-gray-700 border-gray-200"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {savedMsg && (
        <div className="p-2.5 rounded bg-green-50 text-[#006B35] text-xs font-bold">{savedMsg}</div>
      )}

      {form && (
        <form onSubmit={save} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Page Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Telugu Title</label>
              <input
                type="text"
                value={form.title_te || ""}
                onChange={(e) => setForm({ ...form, title_te: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-telugu"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Page Content (HTML supported)
            </label>
            <textarea
              rows={8}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            className="bg-[#006B35] hover:bg-[#00843D] text-white text-xs font-bold px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Page Content
          </button>
        </form>
      )}
    </div>
  );
}
