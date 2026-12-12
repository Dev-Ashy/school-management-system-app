"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: string;
  priority: string;
  isActive: boolean;
  expiresAt: string | null;
}

export default function EditAnnouncementPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    title: "", content: "", audience: "", priority: "NORMAL", expiresAt: "", isActive: true,
  });

  useEffect(() => {
    fetch(`/api/announcements/${id}`)
      .then((r) => r.json())
      .then((json) => {
        if (!json.data) { setNotFound(true); return; }
        const a = json.data as Announcement;
        setForm({
          title: a.title,
          content: a.content,
          audience: a.audience,
          priority: a.priority,
          expiresAt: a.expiresAt ? a.expiresAt.slice(0, 10) : "",
          isActive: a.isActive,
        });
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoadingData(false));
  }, [id]);

  if (notFound) {
    return (
      <div className="empty-state">
        <p className="empty-state-text">Announcement not found</p>
        <button onClick={() => router.push("/dashboard/announcements")} className="btn-secondary mt-4">Back to Announcements</button>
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
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.content.trim()) newErrors.content = "Content is required";
    if (!form.audience) newErrors.audience = "Audience is required";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setLoading(true);
    try {
      const payload: Record<string, string | boolean> = {
        title: form.title,
        content: form.content,
        audience: form.audience,
        priority: form.priority,
        isActive: form.isActive,
      };
      if (form.expiresAt) payload.expiresAt = form.expiresAt;

      const res = await fetch(`/api/announcements/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? data.message ?? "Failed to update announcement");

      showToast("success", "Announcement updated");
      router.push("/dashboard/announcements");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update announcement");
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
        <h1 className="text-2xl font-bold text-navy-900">Edit Announcement</h1>
        <p className="text-gray-500 mt-0.5">Update announcement details</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input value={form.title} onChange={(e) => updateField("title", e.target.value)} className={inputClass("title")} />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
          <textarea rows={5} value={form.content} onChange={(e) => updateField("content", e.target.value)} className={inputClass("content")} />
          {errors.content && <p className="text-xs text-red-500 mt-1">{errors.content}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Audience *</label>
            <select value={form.audience} onChange={(e) => updateField("audience", e.target.value)} className={inputClass("audience")}>
              <option value="ALL">All</option>
              <option value="TEACHERS">Teachers</option>
              <option value="PARENTS">Parents</option>
              <option value="STAFF">Staff</option>
            </select>
            {errors.audience && <p className="text-xs text-red-500 mt-1">{errors.audience}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select value={form.priority} onChange={(e) => updateField("priority", e.target.value)} className={inputClass("priority")}>
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expires At</label>
            <input type="date" value={form.expiresAt} onChange={(e) => updateField("expiresAt", e.target.value)} className={inputClass("expiresAt")} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer pt-5">
            <input type="checkbox" checked={form.isActive} onChange={(e) => updateField("isActive", e.target.checked)}
              className="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500" />
            <span className="text-sm font-medium text-gray-700">Active</span>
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
