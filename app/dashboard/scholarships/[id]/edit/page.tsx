"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

interface StudentOption { id: string; admissionNumber: string; firstName: string; lastName: string; }

interface Scholarship {
  id: string;
  studentId: string | null;
  type: string;
  name: string;
  description: string | null;
  sponsor: string | null;
  percentage: number | null;
  amount: number | null;
  startDate: string;
  endDate: string;
  isAutoRenew: boolean;
  status: string;
  deathBenefitApplied: boolean;
  sponsorDeceased: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  FULL_SCHOLARSHIP: "Full Scholarship",
  TUITION_SCHOLARSHIP: "Tuition Scholarship",
  EXAM_SCHOLARSHIP: "Exam Scholarship",
  WAEC_SCHOLARSHIP: "WAEC Scholarship",
  NECO_SCHOLARSHIP: "NECO Scholarship",
  SIBLING_DISCOUNT: "Sibling Discount",
  PARTIAL_SCHOLARSHIP: "Partial Scholarship",
  CUSTOM_SCHOLARSHIP: "Custom Scholarship",
  DEATH_BENEFIT: "Death Benefit",
};

export default function EditScholarshipPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [students, setStudents] = useState<StudentOption[]>([]);

  const [form, setForm] = useState({
    name: "", type: "", studentId: "", description: "", sponsor: "", percentage: "",
    amount: "", startDate: "", endDate: "", isAutoRenew: false, status: "ACTIVE",
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`/api/scholarships/${id}`).then((r) => r.json()),
      fetch("/api/students?pageSize=100").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([schRes, stuRes]) => {
      if (cancelled) return;
      if (!schRes.data) { setNotFound(true); return; }
      const s = schRes.data as Scholarship;
      setForm({
        name: s.name,
        type: s.type,
        studentId: s.studentId ?? "",
        description: s.description ?? "",
        sponsor: s.sponsor ?? "",
        percentage: s.percentage != null ? String(s.percentage) : "",
        amount: s.amount != null ? String(s.amount) : "",
        startDate: s.startDate.slice(0, 10),
        endDate: s.endDate.slice(0, 10),
        isAutoRenew: s.isAutoRenew,
        status: s.status,
      });
      setStudents(stuRes.data ?? []);
    }).catch(() => setNotFound(true)).finally(() => { if (!cancelled) setLoadingData(false); });
    return () => { cancelled = true; };
  }, [id]);

  if (notFound) {
    return (
      <div className="empty-state">
        <p className="empty-state-text">Scholarship not found</p>
        <button onClick={() => router.push("/dashboard/scholarships")} className="btn-secondary mt-4">Back to Scholarships</button>
      </div>
    );
  }

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Scholarship name is required";
    if (!form.startDate) newErrors.startDate = "Start date is required";
    if (!form.endDate) newErrors.endDate = "End date is required";
    if (form.percentage && (Number(form.percentage) < 0 || Number(form.percentage) > 100)) {
      newErrors.percentage = "Percentage must be between 0 and 100";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, string | number | boolean | null | undefined> = {
        name: form.name,
        type: form.type,
        studentId: form.studentId || null,
        description: form.description || undefined,
        sponsor: form.sponsor || undefined,
        startDate: form.startDate,
        endDate: form.endDate,
        isAutoRenew: form.isAutoRenew,
        status: form.status,
      };
      if (form.percentage) payload.percentage = Number(form.percentage);
      if (form.amount) payload.amount = Number(form.amount);

      const res = await fetch(`/api/scholarships/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? data.message ?? "Failed to update scholarship");

      showToast("success", "Scholarship updated");
      router.push("/dashboard/scholarships");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update scholarship");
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
        <h1 className="text-2xl font-bold text-navy-900">Edit Scholarship</h1>
        <p className="text-gray-500 mt-0.5">Update scholarship details</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input value={form.name} onChange={(e) => updateField("name", e.target.value)} className={inputClass("name")} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
            <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className={inputClass("type")} disabled={form.type === "DEATH_BENEFIT"}>
              {Object.entries(TYPE_LABELS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select value={form.studentId} onChange={(e) => updateField("studentId", e.target.value)} className={inputClass("studentId")} disabled={loadingData}>
              <option value="">No student (general award)</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.admissionNumber} — {s.firstName} {s.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sponsor</label>
            <input value={form.sponsor} onChange={(e) => updateField("sponsor", e.target.value)} className={inputClass("sponsor")} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={(e) => updateField("status", e.target.value)} className={inputClass("status")}>
              <option value="ACTIVE">Active</option>
              <option value="EXPIRED">Expired</option>
              <option value="REVOKED">Revoked</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Percentage (%)</label>
            <input type="number" min="0" max="100" value={form.percentage} onChange={(e) => updateField("percentage", e.target.value)} className={inputClass("percentage")} />
            {errors.percentage && <p className="text-xs text-red-500 mt-1">{errors.percentage}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fixed Amount</label>
            <input type="number" min="0" value={form.amount} onChange={(e) => updateField("amount", e.target.value)} className={inputClass("amount")} />
          </div>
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
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => updateField("description", e.target.value)} className={inputClass("description")} />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isAutoRenew} onChange={(e) => updateField("isAutoRenew", e.target.checked)}
              className="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500" />
            <span className="text-sm font-medium text-gray-700">Auto-renew on expiry</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading || loadingData}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
