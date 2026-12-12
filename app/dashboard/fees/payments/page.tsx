import { requireAuth } from "@/lib/rbac";
import { FeeService } from "@/lib/services/fee.service";
import Link from "next/link";
import { Receipt, Plus, ArrowLeft } from "lucide-react";
import { PaymentActions } from "./payment-actions";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string; status?: string }>;
}) {
  await requireAuth("fees");
  const sp = await searchParams;

  const payments = await FeeService.listPayments({
    studentId: sp.student,
    status: sp.status,
  });

  const totalCollected = payments.filter((p) => p.status !== "REFUNDED").reduce((sum, p) => sum + p.paidAmount, 0);
  const totalOutstanding = payments.filter((p) => p.status !== "REFUNDED").reduce((sum, p) => sum + p.balance, 0);

  const fmt = (n: number) => `₦${n.toLocaleString()}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/dashboard/fees" className="hover:text-brand-600 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Fees
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-navy-900">Payment History</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Collected: <span className="font-semibold text-green-600">{fmt(totalCollected)}</span>
            {" · "}Outstanding: <span className="font-semibold text-red-600">{fmt(totalOutstanding)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/fees/structures" className="btn-secondary">Fee Structures</Link>
          <Link href="/dashboard/fees/new" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Record Payment
          </Link>
        </div>
      </div>

      <div className="table-wrapper">
        {payments.length === 0 ? (
          <div className="empty-state">
            <Receipt className="empty-state-icon" />
            <p className="empty-state-text">No payments recorded yet</p>
            <Link href="/dashboard/fees/new" className="btn-primary mt-4">+ Record Payment</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {["Receipt", "Student", "Fee", "Amount", "Paid", "Balance", "Method", "Date", "Status", "Actions"].map((h) => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="table-row">
                    <td className="px-5 py-3.5 font-mono text-[11px] text-gray-500">{p.receiptNumber ?? "—"}</td>
                    <td className="px-5 py-3.5 font-medium text-navy-900">
                      {p.student.firstName} {p.student.lastName}
                      <span className="block text-[11px] text-gray-400 font-normal">{p.student.admissionNumber}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{p.fee?.name ?? "General"}</td>
                    <td className="px-5 py-3.5 text-gray-600">{fmt(p.amount)}</td>
                    <td className="px-5 py-3.5 font-semibold text-green-600">{fmt(p.paidAmount)}</td>
                    <td className="px-5 py-3.5 font-medium text-red-500">{p.balance > 0 ? fmt(p.balance) : "—"}</td>
                    <td className="px-5 py-3.5 text-[12px] text-gray-500">{p.paymentMethod ?? "—"}</td>
                    <td className="px-5 py-3.5 text-[12px] text-gray-500">{new Date(p.paidDate).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${
                        p.status === "PAID" ? "badge-success" :
                        p.status === "PARTIAL" ? "badge-warning" :
                        p.status === "REFUNDED" ? "badge-neutral" : "badge-danger"
                      }`}>{p.status}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <PaymentActions id={p.id} status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
