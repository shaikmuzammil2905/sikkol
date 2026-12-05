"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Edit, Trash2, Search, CheckCircle, EyeOff, Sparkles, RefreshCw } from "lucide-react";
import { MediaUploader } from "./MediaUploader";

interface CategoryOption {
  id: number;
  name: string;
  slug: string;
}

interface ReporterOption {
  id: number;
  name: string;
}

interface ArticleRow {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  featured_image: string;
  video_url: string;
  category_id: number;
  category_name: string;
  region: string;
  reporter_id: number | null;
  reporter_name: string;
  status: string;
  is_featured: number;
  is_breaking: number;
  views: number;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  published_at: string;
}

export function NewsManager({ isAdmin }: { isAdmin: boolean }) {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [reporters, setReporters] = useState<ReporterOption[]>([]);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [editing, setEditing] = useState<Partial<ArticleRow> | null>(null);
  const [galleryText, setGalleryText] = useState("");
  const [saving, setSaving] = useState(false);
  const [generatingImg, setGeneratingImg] = useState(false);
  const [msg, setMsg] = useState("");

  const handleGenerateImage = async (regenerate = false) => {
    if (!editing) return;
    setGeneratingImg(true);
    setMsg("");
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editing.title,
          category_id: editing.category_id,
          region: editing.region,
          regenerate,
        }),
      });
      const data = await res.json();
      if (data.url) {
        setEditing({ ...editing, featured_image: data.url });
      } else if (data.error) {
        setMsg(data.error);
      }
    } catch {
      setMsg("Image generation failed. You can upload a custom image.");
    } finally {
      setGeneratingImg(false);
    }
  };

  const loadData = useCallback(async () => {
    const params = new URLSearchParams({ all: "1", limit: "50" });
    if (search.trim()) params.set("q", search.trim());
    if (filterCat) params.set("category", filterCat);

    const [newsRes, catRes, repRes] = await Promise.all([
      fetch(`/api/news?${params}`),
      fetch("/api/categories?all=1"),
      fetch("/api/reporters"),
    ]);

    if (newsRes.ok) {
      const d = await newsRes.json();
      setArticles(d.items || []);
    }
    if (catRes.ok) {
      const d = await catRes.json();
      setCategories(d.items || []);
    }
    if (repRes.ok) {
      const d = await repRes.json();
      setReporters(d.items || []);
    }
  }, [search, filterCat]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startNew = () => {
    setEditing({
      title: "",
      slug: "",
      summary: "",
      content: "<p></p>",
      featured_image: "",
      video_url: "",
      category_id: categories[0]?.id || 1,
      region: "srikakulam",
      reporter_id: reporters[0]?.id || null,
      status: "published",
      is_featured: 0,
      is_breaking: 0,
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
    });
    setGalleryText("");
    setMsg("");
  };

  const startEdit = async (row: ArticleRow) => {
    setEditing(row);
    setMsg("");
    const res = await fetch(`/api/news/${row.id}`);
    if (res.ok) {
      const d = await res.json();
      const imgs = (d.item?.gallery_images || []).map((g: { image_url: string }) => g.image_url);
      setGalleryText(imgs.join("\n"));
    }
  };

  const handleSave = async (e: React.FormEvent, overrideStatus?: string) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg("");

    const payload = {
      ...editing,
      status: overrideStatus || editing.status || "published",
      is_featured: Boolean(editing.is_featured),
      is_breaking: Boolean(editing.is_breaking),
      gallery_images: galleryText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const url = editing.id ? `/api/news/${editing.id}` : "/api/news";
    const method = editing.id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (res.ok) {
      setEditing(null);
      setMsg("Article saved successfully.");
      loadData();
    } else {
      const err = await res.json();
      setMsg(err.error || "Failed to save article.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this news article?")) return;
    const res = await fetch(`/api/news/${id}`, { method: "DELETE" });
    if (res.ok) loadData();
  };

  const toggleStatus = async (row: ArticleRow) => {
    const next = row.status === "published" ? "unpublished" : "published";
    await fetch(`/api/news/${row.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    loadData();
  };

  if (editing) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h2 className="text-lg font-black text-[#006B35]">
            {editing.id ? "Edit News Article" : "Add News Article"}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-xs font-bold text-gray-500 hover:text-black cursor-pointer"
          >
            Cancel
          </button>
        </div>

        {msg && <div className="p-2.5 rounded bg-red-50 text-red-700 text-xs">{msg}</div>}

        <form onSubmit={(e) => handleSave(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Telugu / News Headline *
              </label>
              <input
                type="text"
                required
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-telugu"
                placeholder="వార్తా శీర్షికను ఇక్కడ నమోదు చేయండి..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                URL Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                value={editing.slug || ""}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="srikakulam-news-slug"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Category *</label>
              <select
                value={editing.category_id || ""}
                onChange={(e) => setEditing({ ...editing, category_id: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Region</label>
              <select
                value={editing.region || "srikakulam"}
                onChange={(e) => setEditing({ ...editing, region: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="srikakulam">Srikakulam</option>
                <option value="andhra-pradesh">Andhra Pradesh</option>
                <option value="national">National</option>
                <option value="general">General</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Reporter</label>
              <select
                value={editing.reporter_id || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    reporter_id: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">Sikkol Express Desk</option>
                {reporters.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Short Summary</label>
            <textarea
              rows={2}
              value={editing.summary || ""}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-telugu"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Article Content (HTML or paragraphs)
            </label>
            <textarea
              rows={6}
              value={editing.content || ""}
              onChange={(e) => setEditing({ ...editing, content: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-telugu"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <MediaUploader
                label="Featured Image (leave blank to auto-assign)"
                value={editing.featured_image || ""}
                onChange={(url) => setEditing({ ...editing, featured_image: url })}
                category="news"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={generatingImg}
                  onClick={() => handleGenerateImage(false)}
                  className="bg-[#FFD000] hover:bg-[#f2c600] text-[#111111] text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {generatingImg ? "Generating..." : "Generate AI Image"}
                </button>
                {editing.featured_image && (
                  <button
                    type="button"
                    disabled={generatingImg}
                    onClick={() => handleGenerateImage(true)}
                    className="bg-gray-100 hover:bg-gray-200 text-[#111111] text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate Image
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Embedded YouTube Video URL (optional)
                </label>
                <input
                  type="text"
                  value={editing.video_url || ""}
                  onChange={(e) => setEditing({ ...editing, video_url: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Additional Gallery Image URLs (one per line)
                </label>
                <textarea
                  rows={2}
                  value={galleryText}
                  onChange={(e) => setGalleryText(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 py-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_featured)}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked ? 1 : 0 })}
              />
              Featured Slider
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_breaking)}
                onChange={(e) => setEditing({ ...editing, is_breaking: e.target.checked ? 1 : 0 })}
              />
              Mark Breaking
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F7F9F7] p-3 rounded-lg border border-gray-200">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">SEO Title</label>
              <input
                type="text"
                value={editing.seo_title || ""}
                onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={editing.seo_description || ""}
                onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
                className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Keywords</label>
              <input
                type="text"
                value={editing.seo_keywords || ""}
                onChange={(e) => setEditing({ ...editing, seo_keywords: e.target.value })}
                className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSave(e, "draft")}
              className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold hover:bg-gray-100 cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              disabled={saving}
              onClick={(e) => handleSave(e, "published")}
              className="px-5 py-2 rounded-lg bg-[#006B35] hover:bg-[#00843D] text-white text-xs font-bold cursor-pointer"
            >
              {saving ? "Saving..." : "Publish Article"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black text-[#006B35]">News Management</h2>
        <button
          type="button"
          onClick={startNew}
          className="bg-[#006B35] hover:bg-[#00843D] text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add News
        </button>
      </div>

      {msg && <div className="p-2.5 rounded bg-green-50 text-[#006B35] text-xs font-semibold">{msg}</div>}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search headlines..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-xs outline-none"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-gray-500 uppercase">
              <th className="py-2.5 px-2">Headline</th>
              <th className="py-2.5 px-2">Category</th>
              <th className="py-2.5 px-2">Region</th>
              <th className="py-2.5 px-2">Status</th>
              <th className="py-2.5 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {articles.map((row) => (
              <tr key={row.id} className="hover:bg-[#F7F9F7]">
                <td className="py-2.5 px-2 font-telugu font-bold text-[#111111] max-w-xs truncate">
                  {row.title}
                </td>
                <td className="py-2.5 px-2">{row.category_name}</td>
                <td className="py-2.5 px-2 capitalize">{row.region}</td>
                <td className="py-2.5 px-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      row.status === "published"
                        ? "bg-green-100 text-[#006B35]"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="py-2.5 px-2 text-right space-x-1 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    title="Edit"
                    className="p-1.5 rounded hover:bg-gray-200 text-gray-700 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleStatus(row)}
                        title={row.status === "published" ? "Unpublish" : "Publish"}
                        className="p-1.5 rounded hover:bg-gray-200 text-[#006B35] cursor-pointer"
                      >
                        {row.status === "published" ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        title="Delete"
                        className="p-1.5 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
