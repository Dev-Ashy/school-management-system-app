"use client";

import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

export function PaymentActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();

  const handleRefund = async () => {
    if (!confirm("Refund this payment? This marks the payment as refunded.")) return;
    try {
      const res = await fetch(`/api/fees/payments/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to refund payment");
      showToast("success", "Payment refunded");
      router.refresh();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to refund payment");
    }
  };

  if (status === "REFUNDED") return <span className="text-[11px] text-gray-400">Refunded</span>;

  return (
    <button onClick={handleRefund} className="text-[12px] font-medium text-red-500 hover:text-red-600">
      Refund
    </button>
  );
}
