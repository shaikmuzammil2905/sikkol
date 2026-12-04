"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";

export function GrievanceManager() {
  const [form, setForm] = useState({
    officer_name: "",
    designation: "",
    phone: "",
    email: "",
    address: "",
  });
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/grievance")
      .then((r) => r.json())
      .then((d) => {
        if (d.item) setForm(d.item);
      });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/grievance", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) setSaved("Grievance Officer details updated.");
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <h2 className="text-lg font-black text-[#006B35]">Grievance Officer Management</h2>
      {saved && <div className="p-2.5 rounded bg-green-50 text-[#006B35] text-xs font-bold">{saved}</div>}
      <form onSubmit={save} className="space-y-3 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Officer Name</label>
            <input
              type="text"
              required
              value={form.officer_name || ""}
              onChange={(e) => setForm({ ...form, officer_name: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Designation</label>
            <input
              type="text"
              value={form.designation || ""}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Contact Number</label>
            <input
              type="text"
              required
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email || ""}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Office Address</label>
          <textarea
            rows={2}
            value={form.address || ""}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-[#006B35] text-white text-xs font-bold px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-4 h-4" /> Save Grievance Details
        </button>
      </form>
    </div>
  );
}
