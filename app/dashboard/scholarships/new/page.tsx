"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export default function NewScholarshipPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    type: "",
    description: "",
    sponsor: "",
    percentage: "",
    amount: "",
    startDate: "",
    endDate: "",
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Scholarship name is required";
    if (!form.type) newErrors.type = "Scholarship type is required";
    if (!form.startDate) newErrors.startDate = "Start date is required";
    if (!form.endDate) newErrors.endDate = "End date is required";
    if (form.percentage && (isNaN(Number(form.percentage)) || Number(form.percentage) < 0 || Number(form.percentage) > 100)) {
      newErrors.percentage = "Percentage must be between 0 and 100";
    }
    if (form.amount && isNaN(Number(form.amount))) {
      newErrors.amount = "Amount must be a valid number";
    }
    if (form.startDate && form.endDate && new Date(form.startDate) > new Date(form.endDate)) {
      newErrors.endDate = "End date must be after start date";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload: Record<string, string | number> = {
        name: form.name.trim(),
        type: form.type,
        startDate: form.startDate,
        endDate: form.endDate,
      };
      if (form.description.trim()) payload.description = form.description.trim();
      if (form.sponsor.trim()) payload.sponsor = form.sponsor.trim();
      if (form.percentage) payload.percentage = Number(form.percentage);
      if (form.amount) payload.amount = Number(form.amount);

      const res = await fetch("/api/scholarships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to award scholarship");
      }

      showToast("success", "Scholarship awarded successfully");
      router.push("/dashboard/scholarships");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to award scholarship");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 ${
      errors[field] ? "border-red-500" : "border-gray-300"
    }`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Award Scholarship</h1>
        <p className="text-gray-500 mt-0.5">Create a new scholarship award</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">

        {/* Basic Info */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Scholarship Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="e.g. Merit Scholarship 2026" className={inputClass("name")} />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className={inputClass("type")}>
                <option value="">Select type</option>
                <option value="FULL_SCHOLARSHIP">Full Scholarship</option>
                <option value="TUITION_SCHOLARSHIP">Tuition Scholarship</option>
                <option value="PARTIAL_SCHOLARSHIP">Partial Scholarship</option>
                <option value="CUSTOM_SCHOLARSHIP">Custom Scholarship</option>
              </select>
              {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sponsor</label>
              <input value={form.sponsor} onChange={(e) => updateField("sponsor", e.target.value)} placeholder="e.g. State Government" className={inputClass("sponsor")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Brief description of the scholarship" className={inputClass("description")} />
            </div>
          </div>
        </div>

        {/* Financial */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Financial Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Percentage (%)</label>
              <input type="number" min="0" max="100" value={form.percentage} onChange={(e) => updateField("percentage", e.target.value)} placeholder="e.g. 50" className={inputClass("percentage")} />
              {errors.percentage && <p className="text-xs text-red-500 mt-1">{errors.percentage}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fixed Amount</label>
              <input type="number" min="0" value={form.amount} onChange={(e) => updateField("amount", e.target.value)} placeholder="e.g. 50000" className={inputClass("amount")} />
              {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
            </div>
          </div>
        </div>

        {/* Duration */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Duration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input type="date" value={form.startDate} onChange={(e) => updateField("startDate", e.target.value)} className={inputClass("startDate")} />
              {errors.startDate && <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
              <input type="date" value={form.endDate} onChange={(e) => updateField("endDate", e.target.value)} className={inputClass("endDate")} />
              {errors.endDate && <p className="text-xs text-red-500 mt-1">{errors.endDate}</p>}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Saving..." : "Award Scholarship"}
          </button>
        </div>
      </form>
    </div>
  );
}
