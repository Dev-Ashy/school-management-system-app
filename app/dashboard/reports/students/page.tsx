import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { ReportTools } from "@/components/reports/ReportTools";

export default async function StudentReportPage() {
  await requireAuth("reports");

  const [students, totalStudents, activeStudents] = await Promise.all([
    prisma.student.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: { class: { select: { name: true } } },
    }),
    prisma.student.count({ where: { deletedAt: null } }),
    prisma.student.count({ where: { deletedAt: null, isActive: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:flex-col print:items-start">
        <div>
          <Link href="/dashboard/reports" className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Reports
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
          <h1 className="text-2xl font-bold text-navy-900">Student List Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">Total: {totalStudents} · Active: {activeStudents} · Inactive: {totalStudents - activeStudents}</p>
        </div>
        <ReportTools tableId="student-report" filename="student-list" />
      </div>

      <div className="table-wrapper">
        {students.length === 0 ? (
          <div className="empty-state">
            <Users className="empty-state-icon" />
            <p className="empty-state-text">No students found</p>
          </div>
        ) : (
          <table id="student-report" className="w-full text-sm">
            <thead>
              <tr>
                {["Admission No", "Name", "Class", "Gender", "Status", "Enrolled"].map((h) => (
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
                  <td className="px-5 py-3.5">
                    <span className={`badge ${s.isActive ? "badge-success" : "badge-neutral"}`}>
                      {s.academicStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{s.enrollmentDate.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
