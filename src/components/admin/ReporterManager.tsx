"use client";

import React, { useEffect, useState } from "react";
import { Plus, Edit, UserX } from "lucide-react";
import { MediaUploader } from "./MediaUploader";

interface ReporterRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  bio: string;
  profile_image: string;
  assigned_categories: string;
  permissions: string;
  is_active: number;
  article_count?: number;
}

export function ReporterManager() {
  const [items, setItems] = useState<ReporterRow[]>([]);
  const [editing, setEditing] = useState<{
    id?: number;
    name: string;
    email: string;
    password: string;
    phone: string;
    bio: string;
    profile_image: string;
    permissions: string[];
    is_active: boolean;
  } | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await fetch("/api/reporters");
    if (res.ok) setItems((await res.json()).items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (r: ReporterRow) => {
    let perms: string[] = [];
    try {
      perms = JSON.parse(r.permissions || "[]");
    } catch {
      perms = ["create_news", "edit_own_news"];
    }
    setEditing({
      id: r.id,
      name: r.name,
      email: r.email,
      password: "",
      phone: r.phone || "",
      bio: r.bio || "",
      profile_image: r.profile_image || "",
      permissions: perms,
      is_active: Boolean(r.is_active),
    });
    setError("");
  };

  const togglePerm = (perm: string) => {
    if (!editing) return;
    const has = editing.permissions.includes(perm);
    setEditing({
      ...editing,
      permissions: has
        ? editing.permissions.filter((p) => p !== perm)
        : [...editing.permissions, perm],
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError("");

    const url = editing.id ? `/api/reporters/${editing.id}` : "/api/reporters";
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
      setError(d.error || "Failed to save reporter");
    }
  };

  const deactivate = async (id: number) => {
    if (!confirm("Deactivate this reporter account?")) return;
    await fetch(`/api/reporters/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-[#006B35]">Reporter Management</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              email: "",
              password: "",
              phone: "",
              bio: "",
              profile_image: "",
              permissions: ["create_news", "edit_own_news", "upload_media"],
              is_active: true,
            })
          }
          className="bg-[#006B35] text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Reporter
        </button>
      </div>

      {error && <div className="p-2.5 rounded bg-red-50 text-red-700 text-xs">{error}</div>}

      {editing && (
        <form
          onSubmit={save}
          className="bg-[#F7F9F7] p-4 rounded-xl border border-gray-200 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Reporter Name *"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={editing.email}
              onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="password"
              required={!editing.id}
              placeholder={editing.id ? "New Password (leave blank to keep)" : "Initial Password *"}
              value={editing.password}
              onChange={(e) => setEditing({ ...editing, password: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
            <input
              type="text"
              placeholder="Phone Number"
              value={editing.phone}
              onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2 text-xs bg-white"
            />
          </div>

          <MediaUploader
            label="Profile Image"
            value={editing.profile_image}
            onChange={(url) => setEditing({ ...editing, profile_image: url })}
            category="reporters"
          />

          <div className="space-y-1">
            <div className="text-xs font-bold text-gray-700">Role Permissions</div>
            <div className="flex flex-wrap gap-4 text-xs">
              {[
                { key: "create_news", label: "Create News" },
                { key: "edit_own_news", label: "Edit Own News" },
                { key: "publish_news", label: "Publish News" },
                { key: "upload_media", label: "Upload Media" },
              ].map((p) => (
                <label key={p.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.permissions.includes(p.key)}
                    onChange={() => togglePerm(p.key)}
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-[#006B35] text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
            >
              Save Reporter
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
        {items.map((r) => (
          <div key={r.id} className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm">{r.name}</div>
              <div className="text-[11px] text-gray-500">
                {r.email} • {r.article_count ?? 0} articles •{" "}
                <span className={r.is_active ? "text-[#006B35] font-bold" : "text-red-600"}>
                  {r.is_active ? "Active" : "Deactivated"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => startEdit(r)}
                className="p-1.5 hover:bg-gray-100 rounded cursor-pointer"
              >
                <Edit className="w-4 h-4" />
              </button>
              {r.is_active === 1 && (
                <button
                  type="button"
                  onClick={() => deactivate(r.id)}
                  title="Deactivate"
                  className="p-1.5 hover:bg-red-50 text-red-600 rounded cursor-pointer"
                >
                  <UserX className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
