"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export function SubjectActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`Delete subject ${name}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/subjects/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to delete subject");
      showToast("success", `${name} deleted successfully`);
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete subject");
    }
  };

  return (
    <div className="flex items-center justify-end gap-3">
      <Link href={`/dashboard/subjects/${id}/edit`} className="text-[12px] font-medium text-brand-600 hover:text-brand-700">Edit</Link>
      <button onClick={handleDelete} className="text-[12px] font-medium text-red-500 hover:text-red-600">Delete</button>
    </div>
  );
}
