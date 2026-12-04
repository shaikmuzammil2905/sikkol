"use client";

import React, { useEffect, useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { MediaUploader } from "./MediaUploader";

interface VideoRow {
  id: number;
  title: string;
  description: string;
  youtube_url: string;
  video_file_url: string;
  thumbnail_url: string;
  category_id: number | null;
  category_name: string;
  duration: string;
  is_featured: number;
  is_published: number;
}

export function VideoManager() {
  const [items, setItems] = useState<VideoRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [editing, setEditing] = useState<Partial<VideoRow> | null>(null);

  const load = async () => {
    const [vRes, cRes] = await Promise.all([
      fetch("/api/videos?all=1"),
      fetch("/api/categories?all=1"),
    ]);
    if (vRes.ok) setItems((await vRes.json()).items || []);
    if (cRes.ok) setCategories((await cRes.json()).items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const url = editing.id ? `/api/videos/${editing.id}` : "/api/videos";
    const method = editing.id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      load();
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this video?")) return;
    await fetch(`/api/videos/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-[#006B35]">Video / UNCUT Management</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              description: "",
              youtube_url: "",
              video_file_url: "",
              thumbnail_url: "",
              category_id: categories[0]?.id || null,
              duration: "05:00",
              is_featured: 0,
              is_published: 1,
            })
          }
          className="bg-[#006B35] text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Video
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="bg-[#F7F9F7] p-4 rounded-xl border border-gray-200 space-y-3"
        >
          <input
            type="text"
            required
            placeholder="Video Title (Telugu or English)"
            value={editing.title || ""}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white font-telugu"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="YouTube URL (https://youtube.com/watch?v=...)"
              value={editing.youtube_url || ""}
              onChange={(e) => setEditing({ ...editing, youtube_url: e.target.value })}
              className="sm:col-span-2 border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="text"
              placeholder="Duration (e.g. 08:30)"
              value={editing.duration || ""}
              onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <MediaUploader
              label="Video Thumbnail"
              value={editing.thumbnail_url || ""}
              onChange={(url) => setEditing({ ...editing, thumbnail_url: url })}
              category="videos"
            />
            <MediaUploader
              label="Or Upload Video File (MP4/WebM)"
              value={editing.video_file_url || ""}
              onChange={(url) => setEditing({ ...editing, video_file_url: url })}
              category="videos"
              accept="video/*"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <select
              value={editing.category_id || ""}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  category_id: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            >
              <option value="">Uncut / General</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={Boolean(editing.is_featured)}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked ? 1 : 0 })}
              />
              Featured Video
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={Boolean(editing.is_published)}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked ? 1 : 0 })}
              />
              Published
            </label>
          </div>
          <textarea
            rows={2}
            placeholder="Video description..."
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-xs bg-white font-telugu"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-[#006B35] text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
            >
              Save Video
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-bold text-gray-600 px-3 py-2 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-gray-100">
        {items.map((v) => (
          <div key={v.id} className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={v.thumbnail_url || "/images/news/video-interview.svg"}
                alt={v.title}
                className="w-20 h-12 rounded object-cover shrink-0 bg-gray-100"
              />
              <div className="min-w-0">
                <div className="font-telugu font-bold text-sm truncate">{v.title}</div>
                <div className="text-[11px] text-gray-500">
                  {v.category_name} • {v.duration} • {v.is_published ? "Published" : "Draft"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(v)}
                className="p-1.5 hover:bg-gray-100 rounded cursor-pointer"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => remove(v.id)}
                className="p-1.5 hover:bg-red-50 text-red-600 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
