import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { ReportTools } from "@/components/reports/ReportTools";

export default async function ParentReportPage() {
  await requireAuth("reports");

  const [guardians, totalGuardians] = await Promise.all([
    prisma.guardian.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
      include: { _count: { select: { children: true } } },
    }),
    prisma.guardian.count(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:flex-col print:items-start">
        <div>
          <Link href="/dashboard/reports" className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Reports
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
          <h1 className="text-2xl font-bold text-navy-900">Parent Accounts Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">Total guardians: {totalGuardians}</p>
        </div>
        <ReportTools tableId="parent-report" filename="parent-accounts" />
      </div>

      <div className="table-wrapper">
        {guardians.length === 0 ? (
          <div className="empty-state">
            <Users className="empty-state-icon" />
            <p className="empty-state-text">No guardian accounts found</p>
          </div>
        ) : (
          <table id="parent-report" className="w-full text-sm">
            <thead>
              <tr>
                {["Name", "Phone", "Email", "Relationship", "Linked Students", "Created"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {guardians.map((g) => (
                <tr key={g.id} className="table-row">
                  <td className="px-5 py-3.5 font-medium text-navy-900">{g.firstName} {g.lastName}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{g.phone ?? "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{g.email ?? "—"}</td>
                  <td className="px-5 py-3.5 text-gray-500">{g.relationship ?? "—"}</td>
                  <td className="px-5 py-3.5 text-gray-600">{g._count.children}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{g.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
