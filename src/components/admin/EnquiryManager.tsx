"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Search } from "lucide-react";

interface EnquiryRow {
  id: number;
  type: string;
  name: string;
  company_name: string;
  phone: string;
  email: string;
  ad_type: string;
  message: string;
  status: string;
  internal_notes: string;
  created_at: string;
}

export function EnquiryManager() {
  const [items, setItems] = useState<EnquiryRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (q.trim()) params.set("q", q.trim());
    const res = await fetch(`/api/enquiries?${params}`);
    if (res.ok) setItems((await res.json()).items || []);
  }, [statusFilter, q]);

  useEffect(() => {
    load();
  }, [load]);

  const updateEnquiry = async (id: number, data: Partial<EnquiryRow>) => {
    await fetch(`/api/enquiries/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this enquiry?")) return;
    await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-4">
      <h2 className="text-lg font-black text-[#006B35]">Advertising &amp; Contact Enquiries</h2>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone, company..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="text-xs text-gray-500 py-6 text-center">No enquiries found.</div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-xl p-4 space-y-2 bg-[#F7F9F7]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-sm text-[#111111]">{item.name}</span>
                  {item.company_name && (
                    <span className="text-xs text-gray-600"> — {item.company_name}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) => updateEnquiry(item.id, { status: e.target.value })}
                    className="border border-gray-300 rounded px-2 py-1 text-xs bg-white font-bold"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-700 flex flex-wrap gap-x-4 gap-y-1">
                <span>📞 {item.phone}</span>
                {item.email && <span>✉️ {item.email}</span>}
                {item.ad_type && <span>📢 {item.ad_type}</span>}
              </div>
              <p className="text-xs text-gray-800 bg-white p-2.5 rounded border border-gray-200">
                {item.message}
              </p>
              <input
                type="text"
                defaultValue={item.internal_notes || ""}
                placeholder="Add internal note (press Enter or blur to save)..."
                onBlur={(e) => {
                  if (e.target.value !== item.internal_notes) {
                    updateEnquiry(item.id, { internal_notes: e.target.value });
                  }
                }}
                className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
