"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export default function NewClassPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    category: "",
    order: "",
    streams: "",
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
    if (!form.name.trim()) newErrors.name = "Class name is required";
    if (!form.category) newErrors.category = "Category is required";
    if (!form.order.trim()) newErrors.order = "Order is required";
    else if (isNaN(Number(form.order)) || Number(form.order) < 0) newErrors.order = "Order must be a valid number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          category: form.category,
          order: Number(form.order),
          streamNames: form.streams.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to create class");
      }

      showToast("success", "Class created successfully");
      router.push("/dashboard/classes");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to create class");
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
        <h1 className="text-2xl font-bold text-navy-900">Add Class</h1>
        <p className="text-gray-500 mt-0.5">Create a new class in the system</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class Name *</label>
            <input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="e.g. SS1, JS2, PRY5" className={inputClass("name")} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select value={form.category} onChange={(e) => updateField("category", e.target.value)} className={inputClass("category")}>
              <option value="">Select category</option>
              <option value="NURSERY">Nursery</option>
              <option value="PRIMARY">Primary</option>
              <option value="JUNIOR_SECONDARY">Junior Secondary</option>
              <option value="SENIOR_SECONDARY">Senior Secondary</option>
            </select>
            {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Order *</label>
            <input type="number" min="0" value={form.order} onChange={(e) => updateField("order", e.target.value)} placeholder="e.g. 1" className={inputClass("order")} />
            {errors.order && <p className="text-xs text-red-500 mt-1">{errors.order}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Streams</label>
          <p className="text-sm text-gray-500 mb-3">Comma-separated stream names (e.g. A, B, C)</p>
          <input
            value={form.streams}
            onChange={(e) => updateField("streams", e.target.value)}
            placeholder="A, B, C"
            className={inputClass("streams")}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Saving..." : "Add Class"}
          </button>
        </div>
      </form>
    </div>
  );
}
