"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export function AnnouncementActions({ id, title, isActive }: { id: string; title: string; isActive: boolean }) {
  const router = useRouter();

  const handleToggle = async () => {
    try {
      const res = await fetch(`/api/announcements/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to update announcement");
      showToast("success", isActive ? "Announcement deactivated" : "Announcement activated");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update announcement");
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete announcement "${title}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to delete announcement");
      showToast("success", "Announcement deleted");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete announcement");
    }
  };

  return (
    <div className="flex items-center gap-3">
      <Link href={`/dashboard/announcements/${id}/edit`} className="text-[12px] font-medium text-brand-600 hover:text-brand-700">Edit</Link>
      <button onClick={handleToggle} className="text-[12px] font-medium text-gray-500 hover:text-gray-600">
        {isActive ? "Deactivate" : "Activate"}
      </button>
      <button onClick={handleDelete} className="text-[12px] font-medium text-red-500 hover:text-red-600">Delete</button>
    </div>
  );
}
