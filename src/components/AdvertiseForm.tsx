"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

export function AdvertiseForm() {
  const [form, setForm] = useState({
    name: "",
    company_name: "",
    phone: "",
    email: "",
    ad_type: "Homepage Banner",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type: "advertise" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit enquiry.");
      } else {
        setSuccess("Thank you! Your advertising enquiry has been submitted. Our team will contact you shortly.");
        setForm({
          name: "",
          company_name: "",
          phone: "",
          email: "",
          ad_type: "Homepage Banner",
          message: "",
        });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && (
        <div className="p-3.5 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm flex items-start gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#00843D]" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Your Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Enter full name"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#00843D]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">
            Business / Company Name
          </label>
          <input
            type="text"
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            placeholder="Company or brand name"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#00843D]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number *</label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="e.g. 9082645922"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#00843D]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@company.com"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#00843D]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1">Advertisement Type</label>
        <select
          value={form.ad_type}
          onChange={(e) => setForm({ ...form, ad_type: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#00843D] bg-white"
        >
          <option value="Homepage Banner">Homepage Banner Placement</option>
          <option value="News Article Page">News Page Advertisement Placement</option>
          <option value="Category Page">Category Page Advertisement Placement</option>
          <option value="Video / UNCUT Sponsorship">Video / UNCUT Advertisement</option>
          <option value="Business Partnership">Business Partnership / Sponsored Content</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1">Message / Details *</label>
        <textarea
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your campaign, duration, or business partnership enquiry..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#00843D]"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto bg-[#006B35] hover:bg-[#00843D] disabled:opacity-60 text-white font-bold px-6 py-3 rounded-lg inline-flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {loading ? "Submitting..." : "Submit Advertising Enquiry"}
      </button>
    </form>
  );
}
