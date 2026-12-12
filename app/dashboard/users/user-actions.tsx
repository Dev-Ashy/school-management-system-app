"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export function UserActions({ id, name, isActive }: { id: string; name: string; isActive: boolean }) {
  const router = useRouter();

  const handleToggle = async () => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? json.message ?? "Failed to update user");
      showToast("success", isActive ? "User suspended" : "User activated");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update user");
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? json.message ?? "Failed to delete user");
      showToast("success", "User deleted");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete user");
    }
  };

  return (
    <div className="flex items-center justify-end gap-3">
      <Link href={`/dashboard/users/${id}/edit`} className="text-[12px] font-medium text-brand-600 hover:text-brand-700">Edit</Link>
      <button onClick={handleToggle} className="text-[12px] font-medium text-gray-500 hover:text-gray-600">
        {isActive ? "Suspend" : "Activate"}
      </button>
      <button onClick={handleDelete} className="text-[12px] font-medium text-red-500 hover:text-red-600">Delete</button>
    </div>
  );
}
