import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, UserCheck } from "lucide-react";
import { ReportTools } from "@/components/reports/ReportTools";

export default async function TeacherReportPage() {
  await requireAuth("reports");

  const [teachers, totalTeachers, activeTeachers] = await Promise.all([
    prisma.teacher.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        assignedSubjects: { select: { name: true } },
        assignedClasses: { select: { name: true } },
      },
    }),
    prisma.teacher.count(),
    prisma.teacher.count({ where: { isActive: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:flex-col print:items-start">
        <div>
          <Link href="/dashboard/reports" className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Reports
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
          <h1 className="text-2xl font-bold text-navy-900">Teacher List Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">Total: {totalTeachers} · Active: {activeTeachers} · Inactive: {totalTeachers - activeTeachers}</p>
        </div>
        <ReportTools tableId="teacher-report" filename="teacher-list" />
      </div>

      <div className="table-wrapper">
        {teachers.length === 0 ? (
          <div className="empty-state">
            <UserCheck className="empty-state-icon" />
            <p className="empty-state-text">No teachers found</p>
          </div>
        ) : (
          <table id="teacher-report" className="w-full text-sm">
            <thead>
              <tr>
                {["Name", "Staff ID", "Phone", "Specialization", "Subjects", "Classes", "Status"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id} className="table-row">
                  <td className="px-5 py-3.5 font-medium text-navy-900">{t.firstName} {t.lastName}</td>
                  <td className="px-5 py-3.5 font-mono text-[11px] text-gray-500">{t.teacherId}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{t.phone ?? "—"}</td>
                  <td className="px-5 py-3.5 text-gray-500">{t.specialization ?? "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{t.assignedSubjects.map((s) => s.name).join(", ") || "—"}</td>
                  <td className="px-5 py-3.5 text-[12px] text-gray-500">{t.assignedClasses.map((c) => c.name).join(", ") || "—"}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${t.isActive ? "badge-success" : "badge-neutral"}`}>{t.isActive ? "Active" : "Inactive"}</span>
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
