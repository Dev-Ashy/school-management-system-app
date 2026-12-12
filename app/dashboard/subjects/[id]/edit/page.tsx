"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

interface SubjectData {
  id: string;
  name: string;
  code: string | null;
  classId: string | null;
}

interface ClassOption { id: string; name: string; }

export default function EditSubjectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [form, setForm] = useState({ name: "", code: "", classId: "" });

  useEffect(() => {
    Promise.all([
      fetch(`/api/subjects/${id}`).then((r) => r.json()),
      fetch("/api/classes").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([subjRes, clsRes]) => {
      if (!subjRes.data) { setNotFound(true); return; }
      const s = subjRes.data as SubjectData;
      setForm({ name: s.name, code: s.code ?? "", classId: s.classId ?? "" });
      setClasses(clsRes.data ?? []);
    }).catch(() => setNotFound(true)).finally(() => setLoadingData(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast("error", "Subject name is required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/subjects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, code: form.code || undefined, classId: form.classId || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update subject");
      showToast("success", "Subject updated successfully");
      router.push("/dashboard/subjects");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update subject");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = () =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 border-gray-300`;

  if (loadingData) return <div className="py-16 text-center text-gray-400">Loading subject...</div>;

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-12 text-center">
          <p className="text-xl font-semibold text-navy-900">Subject not found</p>
          <button onClick={() => router.push("/dashboard/subjects")} className="btn-primary mt-4">Back to Subjects</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Edit Subject</h1>
        <p className="text-gray-500 mt-0.5">Update subject details</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name *</label>
            <input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
            <input value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} placeholder="e.g. MTH" className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select value={form.classId} onChange={(e) => setForm((p) => ({ ...p, classId: e.target.value }))} className={inputClass()}>
              <option value="">All classes</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={saving}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
