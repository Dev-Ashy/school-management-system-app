import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, Award } from "lucide-react";
import { ReportTools } from "@/components/reports/ReportTools";

export default async function ScholarshipReportPage() {
  await requireAuth("reports");

  const [scholarships, activeCount] = await Promise.all([
    prisma.scholarship.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
      include: {
        student: { select: { firstName: true, lastName: true, admissionNumber: true } },
      },
    }),
    prisma.scholarship.count({ where: { status: "ACTIVE" } }),
  ]);

  const totalValue = scholarships
    .filter((s) => s.status === "ACTIVE" && s.amount)
    .reduce((sum, s) => sum + s.amount!.toNumber(), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:flex-col print:items-start">
        <div>
          <Link href="/dashboard/reports" className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Reports
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
          <h1 className="text-2xl font-bold text-navy-900">Scholarships Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">Total: {scholarships.length} · Active: {activeCount} · Fixed value: ₦{totalValue.toLocaleString()}</p>
        </div>
        <ReportTools tableId="scholarship-report" filename="scholarships" />
      </div>

      <div className="table-wrapper">
        {scholarships.length === 0 ? (
          <div className="empty-state">
            <Award className="empty-state-icon" />
            <p className="empty-state-text">No scholarships awarded</p>
          </div>
        ) : (
          <table id="scholarship-report" className="w-full text-sm">
            <thead>
              <tr>
                {["Student", "Type", "Name", "Sponsor", "Percentage", "Amount", "Period", "Status"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scholarships.map((s) => (
                <tr key={s.id} className="table-row">
                  <td className="px-5 py-3.5 font-medium text-navy-900">
                    {s.student ? `${s.student.firstName} ${s.student.lastName}` : "—"}
                    {s.student && <span className="block text-[11px] text-gray-400 font-normal">{s.student.admissionNumber}</span>}
                  </td>
                  <td className="px-5 py-3.5 text-[11px] font-mono text-gray-500">{s.type}</td>
                  <td className="px-5 py-3.5 text-gray-600">{s.name}</td>
                  <td className="px-5 py-3.5 text-gray-500">{s.sponsor ?? "—"}</td>
                  <td className="px-5 py-3.5 text-gray-600">{s.percentage != null ? `${s.percentage.toNumber()}%` : "—"}</td>
                  <td className="px-5 py-3.5 text-gray-600">{s.amount != null ? `₦${s.amount.toNumber().toLocaleString()}` : "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">
                    {s.startDate.toLocaleDateString()} – {s.endDate.toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${
                      s.status === "ACTIVE" ? "badge-success" :
                      s.status === "EXPIRED" ? "badge-neutral" : "badge-danger"
                    }`}>{s.status}</span>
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
