"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

const CATEGORIES = ["NURSERY", "PRIMARY", "JUNIOR_SECONDARY", "SENIOR_SECONDARY"] as const;

interface ClassData {
  id: string;
  name: string;
  category: string;
  order: number;
  streams: { id: string; name: string }[];
}

export default function EditClassPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", category: "", order: "1" });
  const [streams, setStreams] = useState<string[]>([]);

  useEffect(() => {
    fetch(`/api/classes/${id}`).then((r) => r.json()).then((res) => {
      if (!res.data) { setNotFound(true); return; }
      const c = res.data as ClassData;
      setForm({ name: c.name, category: c.category, order: String(c.order) });
      setStreams(c.streams.map((s) => s.name));
    }).catch(() => setNotFound(true)).finally(() => setLoadingData(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category) {
      showToast("error", "Class name and category are required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/classes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, order: Number(form.order), streamNames: streams }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update class");
      showToast("success", "Class updated successfully");
      router.push("/dashboard/classes");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update class");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = () =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 border-gray-300`;

  if (loadingData) return <div className="py-16 text-center text-gray-400">Loading class...</div>;

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-12 text-center">
          <p className="text-xl font-semibold text-navy-900">Class not found</p>
          <button onClick={() => router.push("/dashboard/classes")} className="btn-primary mt-4">Back to Classes</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Edit Class</h1>
        <p className="text-gray-500 mt-0.5">Update class details and streams</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class Name *</label>
            <input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. SS1" className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select required value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className={inputClass()}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Order *</label>
            <input type="number" min={1} required value={form.order} onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))} className={inputClass()} />
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Streams</h2>
          <p className="text-sm text-gray-500 mb-3">Comma-separated stream names (e.g. A, B, C)</p>
          <input
            value={streams.join(", ")}
            onChange={(e) => setStreams(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
            placeholder="A, B, C"
            className={inputClass()}
          />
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
