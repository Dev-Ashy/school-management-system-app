"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

interface ClassOption { id: string; name: string; }

export default function NewFeeStructurePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [classes, setClasses] = useState<ClassOption[]>([]);

  const [form, setForm] = useState({
    name: "", amount: "", classId: "", isMandatory: true, isInstallment: false,
    description: "", dueDate: "", lateFee: "",
  });

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      .then((json) => setClasses(json.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, []);

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.amount || Number(form.amount) <= 0) newErrors.amount = "Amount is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        amount: Number(form.amount),
        classId: form.classId || undefined,
        isMandatory: form.isMandatory,
        isInstallment: form.isInstallment,
        description: form.description || undefined,
        dueDate: form.dueDate || undefined,
        lateFee: form.lateFee ? Number(form.lateFee) : undefined,
      };

      const res = await fetch("/api/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast("success", "Fee structure created successfully");
        router.push("/dashboard/fees/structures");
      } else {
        const data = await res.json().catch(() => ({}));
        showToast("error", data.error || data.message || "Failed to create fee structure");
      }
    } catch {
      showToast("error", "Something went wrong");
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
        <h1 className="text-2xl font-bold text-navy-900">Create Fee Structure</h1>
        <p className="text-gray-500 mt-0.5">Define a new fee for the school</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Fee Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="e.g. Tuition Fee" className={inputClass("name")} />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₦) *</label>
              <input type="number" min="0" required value={form.amount} onChange={(e) => updateField("amount", e.target.value)} placeholder="e.g. 50000" className={inputClass("amount")} />
              {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select value={form.classId} onChange={(e) => updateField("classId", e.target.value)} className={inputClass("classId")} disabled={loadingData}>
                <option value="">{loadingData ? "Loading..." : "All Classes"}</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input type="date" value={form.dueDate} onChange={(e) => updateField("dueDate", e.target.value)} className={inputClass("dueDate")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Late Fee (₦)</label>
              <input type="number" min="0" value={form.lateFee} onChange={(e) => updateField("lateFee", e.target.value)} placeholder="e.g. 1000" className={inputClass("lateFee")} />
            </div>
            <div className="flex flex-col gap-3 pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isMandatory} onChange={(e) => updateField("isMandatory", e.target.checked)}
                  className="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500" />
                <span className="text-sm font-medium text-gray-700">Mandatory fee</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isInstallment} onChange={(e) => updateField("isInstallment", e.target.checked)}
                  className="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500" />
                <span className="text-sm font-medium text-gray-700">Payable in installments</span>
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Optional description..." className={inputClass("description")} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Saving..." : "Create Fee Structure"}
          </button>
        </div>
      </form>
    </div>
  );
}
