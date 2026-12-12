"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";
import { Settings, UserPlus, ShieldCheck, Trash2, ArrowRight, Save } from "lucide-react";
import Link from "next/link";

export default function SettingsPageClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    schoolName: "", shortName: "", initials: "", schoolEmail: "", schoolPhone: "",
    website: "", address: "", motto: "", currentSession: "", currentTerm: "", nextTermBegins: "",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((json) => {
        const s = json.data ?? {};
        setForm({
          schoolName: s.schoolName ?? "",
          shortName: s.shortName ?? "",
          initials: s.initials ?? "",
          schoolEmail: s.schoolEmail ?? "",
          schoolPhone: s.schoolPhone ?? "",
          website: s.website ?? "",
          address: s.address ?? "",
          motto: s.motto ?? "",
          currentSession: s.currentSession ?? "",
          currentTerm: s.currentTerm ?? "",
          nextTermBegins: s.nextTermBegins ?? "",
        });
      })
      .catch(() => showToast("error", "Failed to load settings"))
      .finally(() => setLoadingData(false));
  }, []);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!form.schoolName.trim()) newErrors.schoolName = "School name is required";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? data.message ?? "Failed to save settings");

      showToast("success", "Settings saved successfully");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save settings");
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
        <h1 className="text-2xl font-bold text-navy-900">System Settings</h1>
        <p className="text-gray-500 mt-0.5">Configure school profile and system preferences</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* School Profile */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">School Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">School Name *</label>
              <input value={form.schoolName} onChange={(e) => updateField("schoolName", e.target.value)} className={inputClass("schoolName")} />
              {errors.schoolName && <p className="text-xs text-red-500 mt-1">{errors.schoolName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Name</label>
              <input value={form.shortName} onChange={(e) => updateField("shortName", e.target.value)} className={inputClass("shortName")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Initials</label>
              <input value={form.initials} onChange={(e) => updateField("initials", e.target.value)} className={inputClass("initials")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">School Email</label>
              <input value={form.schoolEmail} onChange={(e) => updateField("schoolEmail", e.target.value)} className={inputClass("schoolEmail")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input value={form.schoolPhone} onChange={(e) => updateField("schoolPhone", e.target.value)} className={inputClass("schoolPhone")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
              <input value={form.website} onChange={(e) => updateField("website", e.target.value)} className={inputClass("website")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Motto</label>
              <input value={form.motto} onChange={(e) => updateField("motto", e.target.value)} className={inputClass("motto")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea rows={2} value={form.address} onChange={(e) => updateField("address", e.target.value)} className={inputClass("address")} />
            </div>
          </div>
        </div>

        {/* Academic Session */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Academic Session</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Session</label>
              <input value={form.currentSession} onChange={(e) => updateField("currentSession", e.target.value)} placeholder="e.g. 2025/2026" className={inputClass("currentSession")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Term</label>
              <select value={form.currentTerm} onChange={(e) => updateField("currentTerm", e.target.value)} className={inputClass("currentTerm")}>
                <option value="">Select term</option>
                <option value="1st Term">1st Term</option>
                <option value="2nd Term">2nd Term</option>
                <option value="3rd Term">3rd Term</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Next Term Begins</label>
              <input type="date" value={form.nextTermBegins} onChange={(e) => updateField("nextTermBegins", e.target.value)} className={inputClass("nextTermBegins")} />
            </div>
          </div>
        </div>

        {/* Staff & Roles */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Staff & Permissions</h2>
          <div className="space-y-3">
            <Link href="/dashboard/users/new" className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-50 flex items-center justify-center"><UserPlus className="w-4 h-4 text-brand-600" /></div>
                <div>
                  <p className="font-medium text-gray-900 text-[13px]">Create Staff Account</p>
                  <p className="text-[11px] text-gray-500">Add a new system user with a role</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-brand-600 transition-colors" />
            </Link>
            <Link href="/dashboard/users" className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center"><Settings className="w-4 h-4 text-blue-600" /></div>
                <div>
                  <p className="font-medium text-gray-900 text-[13px]">Manage Users</p>
                  <p className="text-[11px] text-gray-500">Suspend, edit, or reset user accounts</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-brand-600 transition-colors" />
            </Link>
            <Link href="/dashboard/roles" className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center"><ShieldCheck className="w-4 h-4 text-purple-600" /></div>
                <div>
                  <p className="font-medium text-gray-900 text-[13px]">Roles & Permissions</p>
                  <p className="text-[11px] text-gray-500">Review role-based access control</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-brand-600 transition-colors" />
            </Link>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: "#fed7aa" }}>
          <h2 className="font-semibold text-gray-900 mb-4">Danger Zone</h2>
          <div className="flex items-center justify-between p-3 border border-red-100 rounded-lg bg-red-50/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center"><Trash2 className="w-4 h-4 text-red-600" /></div>
              <div>
                <p className="font-medium text-gray-900 text-[13px]">Destructive actions</p>
                <p className="text-[11px] text-gray-500">Deleting records is permanent and cannot be undone</p>
              </div>
            </div>
            <Link href="/dashboard/users" className="text-[12px] font-medium text-red-500 hover:text-red-600">Manage Users</Link>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={loading || loadingData}
            className="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium flex items-center gap-2">
            <Save className="w-4 h-4" />
            {loading ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
