"use client";

import React, { useEffect, useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";

interface CategoryRow {
  id: number;
  name: string;
  name_te: string;
  slug: string;
  icon: string;
  description: string;
  display_order: number;
  is_active: number;
  article_count?: number;
}

export function CategoryManager() {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [editing, setEditing] = useState<Partial<CategoryRow> | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await fetch("/api/categories?all=1");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError("");
    const url = editing.id ? `/api/categories/${editing.id}` : "/api/categories";
    const method = editing.id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });

    if (res.ok) {
      setEditing(null);
      load();
    } else {
      const d = await res.json();
      setError(d.error || "Failed to save category");
    }
  };

  const handleDelete = async (id: number) => {
    setError("");
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      load();
    } else {
      const d = await res.json();
      setError(d.error || "Cannot delete category");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-[#006B35]">Category Management</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              name_te: "",
              slug: "",
              icon: "newspaper",
              description: "",
              display_order: items.length + 1,
              is_active: 1,
            })
          }
          className="bg-[#006B35] text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {error && <div className="p-3 rounded bg-red-50 text-red-700 text-xs">{error}</div>}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#F7F9F7] p-4 rounded-xl border border-gray-200 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Name (e.g. Politics)"
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="text"
              placeholder="Telugu Name (e.g. రాజకీయాలు)"
              value={editing.name_te || ""}
              onChange={(e) => setEditing({ ...editing, name_te: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white font-telugu"
            />
            <input
              type="text"
              placeholder="Slug (e.g. politics)"
              value={editing.slug || ""}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={editing.icon || "newspaper"}
              onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            >
              <option value="landmark">Politics (Landmark)</option>
              <option value="shield-alert">Crime (Shield)</option>
              <option value="sprout">Agriculture (Sprout)</option>
              <option value="cloud-sun">Weather (Cloud)</option>
              <option value="briefcase">Jobs (Briefcase)</option>
              <option value="trophy">Sports (Trophy)</option>
              <option value="newspaper">General (Newspaper)</option>
            </select>
            <input
              type="number"
              placeholder="Order"
              value={editing.display_order || 1}
              onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={Boolean(editing.is_active)}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked ? 1 : 0 })}
              />
              Active
            </label>
          </div>
          <textarea
            rows={2}
            placeholder="Category description..."
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-xs bg-white font-telugu"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-[#006B35] text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
            >
              Save Category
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
        {items.map((c) => (
          <div key={c.id} className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-[#111111]">
                {c.name}{" "}
                {c.name_te && <span className="font-telugu text-[#006B35]">({c.name_te})</span>}
              </div>
              <div className="text-[11px] text-gray-500">
                /{c.slug} • {c.article_count ?? 0} articles • {c.is_active ? "Active" : "Inactive"}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setEditing(c)}
                className="p-1.5 hover:bg-gray-100 rounded cursor-pointer"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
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
