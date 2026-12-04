"use client";

import React, { useEffect, useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { MediaUploader } from "./MediaUploader";

interface AdRow {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  placement: string;
  display_order: number;
  is_active: number;
  start_date: string;
  end_date: string;
}

export function BannerManager() {
  const [items, setItems] = useState<AdRow[]>([]);
  const [editing, setEditing] = useState<Partial<AdRow> | null>(null);

  const load = async () => {
    const res = await fetch("/api/ads?all=1");
    if (res.ok) setItems((await res.json()).items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const url = editing.id ? `/api/ads/${editing.id}` : "/api/ads";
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
    await fetch(`/api/ads/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-[#006B35]">Banner &amp; Advertisement Management</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              image_url: "",
              link_url: "/advertise",
              placement: "homepage",
              display_order: items.length + 1,
              is_active: 1,
              start_date: "",
              end_date: "",
            })
          }
          className="bg-[#006B35] text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Advertisement
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="bg-[#F7F9F7] p-4 rounded-xl border border-gray-200 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Campaign / Banner Title"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="text"
              placeholder="Target Link URL"
              value={editing.link_url || ""}
              onChange={(e) => setEditing({ ...editing, link_url: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
          </div>

          <MediaUploader
            label="Advertisement Banner Image"
            value={editing.image_url || ""}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            category="ads"
          />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            <select
              value={editing.placement || "homepage"}
              onChange={(e) => setEditing({ ...editing, placement: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            >
              <option value="homepage">Homepage</option>
              <option value="sidebar">Sidebar</option>
              <option value="category">Category Pages</option>
              <option value="article">Article Pages</option>
              <option value="video">Video Section</option>
            </select>
            <input
              type="date"
              value={editing.start_date || ""}
              onChange={(e) => setEditing({ ...editing, start_date: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="date"
              value={editing.end_date || ""}
              onChange={(e) => setEditing({ ...editing, end_date: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={Boolean(editing.is_active)}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked ? 1 : 0 })}
              />
              Enabled
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-[#006B35] text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
            >
              Save Advertisement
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
        {items.map((ad) => (
          <div key={ad.id} className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={ad.image_url}
                alt={ad.title}
                className="w-24 h-12 rounded object-cover shrink-0 bg-gray-100"
              />
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{ad.title}</div>
                <div className="text-[11px] text-gray-500">
                  Placement: {ad.placement} • {ad.is_active ? "Active" : "Disabled"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(ad)}
                className="p-1.5 hover:bg-gray-100 rounded cursor-pointer"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => remove(ad.id)}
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
