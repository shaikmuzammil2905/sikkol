"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Zap } from "lucide-react";

interface BreakingRow {
  id: number;
  headline: string;
  url: string;
  display_order: number;
  is_active: number;
}

export function BreakingManager() {
  const [items, setItems] = useState<BreakingRow[]>([]);
  const [tickerEnabled, setTickerEnabled] = useState(true);
  const [headline, setHeadline] = useState("");
  const [url, setUrl] = useState("");

  const load = async () => {
    const res = await fetch("/api/breaking?all=1");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
      setTickerEnabled(Boolean(d.ticker_enabled));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addBreaking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) return;
    await fetch("/api/breaking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headline, url, display_order: items.length + 1 }),
    });
    setHeadline("");
    setUrl("");
    load();
  };

  const toggleItem = async (row: BreakingRow) => {
    await fetch("/api/breaking", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, is_active: row.is_active ? 0 : 1 }),
    });
    load();
  };

  const toggleGlobalTicker = async () => {
    const next = !tickerEnabled;
    setTickerEnabled(next);
    await fetch("/api/breaking", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticker_enabled: next }),
    });
  };

  const remove = async (id: number) => {
    await fetch(`/api/breaking?id=${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black text-[#006B35] flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#D92D20]" /> Breaking News Ticker
        </h2>
        <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer bg-[#F7F9F7] px-3 py-2 rounded-lg border border-gray-200">
          <input type="checkbox" checked={tickerEnabled} onChange={toggleGlobalTicker} />
          Show Breaking Ticker on Website
        </label>
      </div>

      <form onSubmit={addBreaking} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input
          type="text"
          required
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Breaking news headline in Telugu or English..."
          className="sm:col-span-7 border border-gray-300 rounded-lg px-3 py-2 text-sm font-telugu"
        />
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Optional link e.g. /news/slug"
          className="sm:col-span-3 border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="sm:col-span-2 bg-[#006B35] hover:bg-[#00843D] text-white text-xs font-bold px-3 py-2 rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="divide-y divide-gray-100">
        {items.map((item) => (
          <div key={item.id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-telugu text-sm font-bold text-[#111111] truncate">
                {item.headline}
              </div>
              {item.url && <div className="text-[11px] text-gray-500">{item.url}</div>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleItem(item)}
                className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                  item.is_active ? "bg-green-100 text-[#006B35]" : "bg-gray-100 text-gray-600"
                }`}
              >
                {item.is_active ? "Active" : "Inactive"}
              </button>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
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
