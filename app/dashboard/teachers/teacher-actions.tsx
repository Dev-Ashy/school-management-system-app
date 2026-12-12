"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeleteTeacher } from "@/hooks/use-teachers";
import { showToast } from "@/components/ui/Toast";

export function TeacherActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const { deleteTeacher, loading } = useDeleteTeacher();

  const handleDelete = async () => {
    if (!confirm(`Delete teacher ${name}? This will also deactivate their login account.`)) return;
    const ok = await deleteTeacher(id);
    if (ok) {
      showToast("success", `${name} deleted successfully`);
      router.refresh();
    } else {
      showToast("error", "Failed to delete teacher");
    }
  };

  return (
    <div className="flex items-center justify-end gap-3">
      <Link href={`/dashboard/teachers/${id}/edit`} className="text-[12px] font-medium text-brand-600 hover:text-brand-700">Edit</Link>
      <button onClick={handleDelete} disabled={loading}
        className="text-[12px] font-medium text-red-500 hover:text-red-600 disabled:opacity-50">
        {loading ? "..." : "Delete"}
      </button>
    </div>
  );
}
