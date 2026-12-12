import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, DollarSign } from "lucide-react";
import { ReportTools } from "@/components/reports/ReportTools";

export default async function FeeReportPage() {
  await requireAuth("reports");

  const [payments, collected, outstanding, refunded] = await Promise.all([
    prisma.feePayment.findMany({
      orderBy: { paidDate: "desc" },
      take: 500,
      include: {
        student: { select: { firstName: true, lastName: true, admissionNumber: true } },
        fee: { select: { name: true } },
      },
    }),
    prisma.feePayment.aggregate({
      _sum: { paidAmount: true },
      where: { status: { not: "REFUNDED" } },
    }),
    prisma.feePayment.aggregate({
      _sum: { balance: true },
      where: { status: { in: ["PARTIAL", "PENDING", "OVERDUE"] } },
    }),
    prisma.feePayment.aggregate({
      _sum: { paidAmount: true },
      where: { status: "REFUNDED" },
    }),
  ]);

  const fmt = (n: number) => `₦${n.toLocaleString()}`;
  const totalCollected = collected._sum.paidAmount?.toNumber() ?? 0;
  const totalOutstanding = outstanding._sum.balance?.toNumber() ?? 0;
  const totalRefunded = refunded._sum.paidAmount?.toNumber() ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:flex-col print:items-start">
        <div>
          <Link href="/dashboard/reports" className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Reports
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
          <h1 className="text-2xl font-bold text-navy-900">Fee Collection Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Collected: <span className="font-semibold text-green-600">{fmt(totalCollected)}</span>
            {" · "}Outstanding: <span className="font-semibold text-red-600">{fmt(totalOutstanding)}</span>
            {" · "}Refunded: <span className="font-semibold text-gray-500">{fmt(totalRefunded)}</span>
          </p>
        </div>
        <ReportTools tableId="fee-report" filename="fee-collection" />
      </div>

      <div className="table-wrapper">
        {payments.length === 0 ? (
          <div className="empty-state">
            <DollarSign className="empty-state-icon" />
            <p className="empty-state-text">No payments recorded</p>
          </div>
        ) : (
          <table id="fee-report" className="w-full text-sm">
            <thead>
              <tr>
                {["Receipt", "Student", "Fee", "Amount", "Paid", "Balance", "Method", "Date", "Status"].map((h) => (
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
                  <td className="px-5 py-3.5 text-gray-600">{fmt(p.amount.toNumber())}</td>
                  <td className="px-5 py-3.5 font-semibold text-green-600">{fmt(p.paidAmount.toNumber())}</td>
                  <td className="px-5 py-3.5 font-medium text-red-500">{p.balance.toNumber() > 0 ? fmt(p.balance.toNumber()) : "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{p.paymentMethod ?? "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{p.paidDate.toLocaleDateString()}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${
                      p.status === "PAID" ? "badge-success" :
                      p.status === "PARTIAL" ? "badge-warning" :
                      p.status === "REFUNDED" ? "badge-neutral" : "badge-danger"
                    }`}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
