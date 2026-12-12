import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { ReportTools } from "@/components/reports/ReportTools";

export default async function AdmissionsReportPage() {
  await requireAuth("reports");

  const [students, currentTermAdmissions, totalAdmissions] = await Promise.all([
    prisma.student.findMany({
      where: { deletedAt: null },
      orderBy: { enrollmentDate: "desc" },
      include: { class: { select: { name: true } } },
    }),
    prisma.student.count({ where: { deletedAt: null, isActive: true } }),
    prisma.student.count({ where: { deletedAt: null } }),
  ]);

  const thisTerm = students.filter((s) => {
    const now = new Date();
    const enrolled = s.enrollmentDate;
    return enrolled.getMonth() === now.getMonth() && enrolled.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:flex-col print:items-start">
        <div>
          <Link href="/dashboard/reports" className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Reports
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
          <h1 className="text-2xl font-bold text-navy-900">Admissions Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Total admissions: {totalAdmissions} · Active: {currentTermAdmissions} · This month: {thisTerm}
          </p>
        </div>
        <ReportTools tableId="admission-report" filename="admissions" />
      </div>

      <div className="table-wrapper">
        {students.length === 0 ? (
          <div className="empty-state">
            <FileText className="empty-state-icon" />
            <p className="empty-state-text">No admissions found</p>
          </div>
        ) : (
          <table id="admission-report" className="w-full text-sm">
            <thead>
              <tr>
                {["Admission No", "Name", "Class", "Gender", "Enrollment Date", "Status"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="table-row">
                  <td className="px-5 py-3.5 font-mono text-[11px] text-gray-500">{s.admissionNumber}</td>
                  <td className="px-5 py-3.5 font-medium text-navy-900">{s.firstName} {s.lastName}</td>
                  <td className="px-5 py-3.5 text-gray-500">{s.class?.name ?? "—"}</td>
                  <td className="px-5 py-3.5 text-gray-500">{s.gender ?? "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{s.enrollmentDate.toLocaleDateString()}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${s.isActive ? "badge-success" : "badge-neutral"}`}>{s.academicStatus}</span>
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
