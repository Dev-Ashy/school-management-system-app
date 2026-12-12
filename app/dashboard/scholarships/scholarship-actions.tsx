"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export function ScholarshipActions({ id, name, status }: { id: string; name: string; status: string }) {
  const router = useRouter();

  const handleRevoke = async () => {
    if (!confirm(`Revoke scholarship "${name}"?`)) return;
    try {
      const res = await fetch(`/api/scholarships/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REVOKED" }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to revoke scholarship");
      showToast("success", "Scholarship revoked");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to revoke scholarship");
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete scholarship "${name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/scholarships/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to delete scholarship");
      showToast("success", "Scholarship deleted");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete scholarship");
    }
  };

  return (
    <div className="flex items-center justify-end gap-3">
      <Link href={`/dashboard/scholarships/${id}/edit`} className="text-[12px] font-medium text-brand-600 hover:text-brand-700">Edit</Link>
      {status === "ACTIVE" && (
        <button onClick={handleRevoke} className="text-[12px] font-medium text-orange-500 hover:text-orange-600">Revoke</button>
      )}
      <button onClick={handleDelete} className="text-[12px] font-medium text-red-500 hover:text-red-600">Delete</button>
    </div>
  );
}
