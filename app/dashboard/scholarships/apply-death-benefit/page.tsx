"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";
import { Heart } from "lucide-react";

interface StudentOption { id: string; firstName: string; lastName: string; }

export default function ApplyDeathBenefitPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [search, setSearch] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    studentId: "", sponsorName: "", deathDate: "", description: "",
  });

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      .then((json) => setStudents(json.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingStudents(false));
  }, []);

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    return `${s.firstName} ${s.lastName}`.toLowerCase().includes(q);
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!form.studentId) newErrors.studentId = "Student is required";
    if (!form.sponsorName.trim()) newErrors.sponsorName = "Sponsor name is required";
    if (!form.deathDate) newErrors.deathDate = "Date of death is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        studentId: form.studentId,
        type: "DEATH_BENEFIT",
        sponsorName: form.sponsorName,
        deathDate: form.deathDate,
        description: form.description || undefined,
        percentage: 100,
      };

      const res = await fetch("/api/scholarships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast("success", "Death benefit scholarship applied successfully");
        router.push("/dashboard/scholarships");
      } else {
        const data = await res.json().catch(() => ({}));
        showToast("error", data.error || data.message || "Failed to apply scholarship");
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
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-500" />
          Apply Death Benefit Scholarship
        </h1>
        <p className="text-gray-500 mt-0.5">Grant a full scholarship to a student who has lost a fee sponsor</p>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-sm text-red-800">
          <strong>Note:</strong> This grants a 100% scholarship to the selected student until graduation.
          This is intended for situations where a fee sponsor has passed away.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Student</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search Student *</label>
            <input
              type="text"
              placeholder="Type student name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={inputClass("studentId")}
              disabled={loadingStudents}
            />
            {errors.studentId && <p className="text-xs text-red-500 mt-1">{errors.studentId}</p>}
            {search && filteredStudents.length > 0 && (
              <div className="mt-1 border border-gray-200 rounded-md max-h-48 overflow-y-auto">
                {filteredStudents.map((s) => (
                  <button
                    key={s.id} type="button"
                    onClick={() => { setForm((p) => ({ ...p, studentId: s.id })); setSearch(`${s.firstName} ${s.lastName}`); setErrors((p) => { const next = { ...p }; delete next.studentId; return next; }); }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors ${
                      form.studentId === s.id ? "bg-brand-50 text-brand-700" : "text-gray-700"
                    }`}
                  >
                    {s.firstName} {s.lastName}
                  </button>
                ))}
              </div>
            )}
            {form.studentId && (
              <p className="text-xs text-green-600 mt-1">Student selected</p>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sponsor Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sponsor Name *</label>
              <input required value={form.sponsorName} onChange={(e) => updateField("sponsorName", e.target.value)} placeholder="Name of the deceased sponsor" className={inputClass("sponsorName")} />
              {errors.sponsorName && <p className="text-xs text-red-500 mt-1">{errors.sponsorName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Death *</label>
              <input type="date" required value={form.deathDate} onChange={(e) => updateField("deathDate", e.target.value)} className={inputClass("deathDate")} />
              {errors.deathDate && <p className="text-xs text-red-500 mt-1">{errors.deathDate}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Additional details..." className={inputClass("description")} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Submitting..." : "Apply Death Benefit"}
          </button>
        </div>
      </form>
    </div>
  );
}
