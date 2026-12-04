"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { MediaUploader } from "./MediaUploader";

export function SettingsManager() {
  const [form, setForm] = useState({
    site_name: "",
    tagline_te: "",
    logo_url: "",
    contact_phone: "",
    contact_email: "",
    advertise_email: "",
    website_url: "",
    location_label: "",
    footer_description: "",
    copyright_text: "",
    youtube_url: "",
    facebook_url: "",
    instagram_url: "",
    x_url: "",
    whatsapp_url: "",
    telegram_url: "",
  });
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.item) setForm(d.item);
      });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) setSaved("Website settings saved and applied.");
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <h2 className="text-lg font-black text-[#006B35]">Website Settings &amp; Branding</h2>
      {saved && <div className="p-2.5 rounded bg-green-50 text-[#006B35] text-xs font-bold">{saved}</div>}

      <form onSubmit={save} className="space-y-4 max-w-3xl">
        <MediaUploader
          label="Website Logo"
          value={form.logo_url || ""}
          onChange={(url) => setForm({ ...form, logo_url: url })}
          category="branding"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Website Name</label>
            <input
              type="text"
              value={form.site_name || ""}
              onChange={(e) => setForm({ ...form, site_name: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Telugu Tagline</label>
            <input
              type="text"
              value={form.tagline_te || ""}
              onChange={(e) => setForm({ ...form, tagline_te: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-telugu"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Contact / Advertise Phone
            </label>
            <input
              type="text"
              value={form.contact_phone || ""}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Advertise Email</label>
            <input
              type="email"
              value={form.advertise_email || ""}
              onChange={(e) => setForm({ ...form, advertise_email: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Website URL</label>
            <input
              type="text"
              value={form.website_url || ""}
              onChange={(e) => setForm({ ...form, website_url: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Location Label</label>
            <input
              type="text"
              value={form.location_label || ""}
              onChange={(e) => setForm({ ...form, location_label: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="YouTube URL"
            value={form.youtube_url || ""}
            onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Facebook URL"
            value={form.facebook_url || ""}
            onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Instagram URL"
            value={form.instagram_url || ""}
            onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="X (Twitter) URL"
            value={form.x_url || ""}
            onChange={(e) => setForm({ ...form, x_url: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="WhatsApp URL"
            value={form.whatsapp_url || ""}
            onChange={(e) => setForm({ ...form, whatsapp_url: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Telegram URL"
            value={form.telegram_url || ""}
            onChange={(e) => setForm({ ...form, telegram_url: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Footer Description</label>
            <input
              type="text"
              value={form.footer_description || ""}
              onChange={(e) => setForm({ ...form, footer_description: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Copyright Text</label>
            <input
              type="text"
              value={form.copyright_text || ""}
              onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-[#006B35] text-white text-xs font-bold px-5 py-2.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </form>
    </div>
  );
}
