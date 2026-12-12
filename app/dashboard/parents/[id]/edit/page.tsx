"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

interface StudentOption { id: string; firstName: string; lastName: string; }

interface Guardian {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string;
  address: string | null;
  occupation: string | null;
  relationship: string;
  isPrimary: boolean;
  children: { student: { id: string; firstName: string; lastName: string } }[];
}

export default function EditParentPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", address: "",
    occupation: "", relationship: "Guardian", isPrimary: false,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`/api/parents/${id}`).then((r) => r.json()),
      fetch("/api/students?pageSize=100").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([gRes, sRes]) => {
      if (cancelled) return;
      if (!gRes.data) { setNotFound(true); return; }
      const g = gRes.data as Guardian;
      setForm({
        firstName: g.firstName,
        lastName: g.lastName,
        email: g.email ?? "",
        phone: g.phone,
        address: g.address ?? "",
        occupation: g.occupation ?? "",
        relationship: g.relationship,
        isPrimary: g.isPrimary,
      });
      setSelectedStudents(g.children.map((c) => c.student.id));
      setStudents((sRes.data ?? []).map((s: Guardian["children"][number]["student"]) => ({
        id: s.id, firstName: s.firstName, lastName: s.lastName,
      })));
    }).catch(() => setNotFound(true)).finally(() => { if (!cancelled) setLoadingData(false); });
    return () => { cancelled = true; };
  }, [id]);

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleStudent = (sid: string) => {
    setSelectedStudents((prev) => prev.includes(sid) ? prev.filter((s) => s !== sid) : [...prev, sid]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.phone.trim()) {
      showToast("error", "First name, last name and phone are required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/parents/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, email: form.email || undefined, studentIds: selectedStudents }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update parent");
      showToast("success", "Parent updated successfully");
      router.push("/dashboard/parents");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update parent");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = () =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 border-gray-300`;

  if (loadingData) return <div className="py-16 text-center text-gray-400">Loading parent...</div>;

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-12 text-center">
          <p className="text-xl font-semibold text-navy-900">Parent not found</p>
          <button onClick={() => router.push("/dashboard/parents")} className="btn-primary mt-4">Back to Parents</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Edit Parent / Guardian</h1>
        <p className="text-gray-500 mt-0.5">Update parent details and linked children</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
            <input required value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
            <input required value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <input required value={form.phone} onChange={(e) => updateField("phone", e.target.value)} className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass()} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Relationship</label>
            <select value={form.relationship} onChange={(e) => updateField("relationship", e.target.value)} className={inputClass()}>
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Guardian">Guardian</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
            <input value={form.occupation} onChange={(e) => updateField("occupation", e.target.value)} className={inputClass()} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input value={form.address} onChange={(e) => updateField("address", e.target.value)} className={inputClass()} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={form.isPrimary} onChange={(e) => updateField("isPrimary", e.target.checked)} className="w-4 h-4" />
          Primary contact
        </label>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Linked Children</h2>
          {students.length === 0 ? (
            <p className="text-sm text-gray-400">No students available</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {students.map((s) => (
                <button key={s.id} type="button" onClick={() => toggleStudent(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                    selectedStudents.includes(s.id)
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-brand-400"
                  }`}>
                  {s.firstName} {s.lastName}
                </button>
              ))}
            </div>
          )}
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
