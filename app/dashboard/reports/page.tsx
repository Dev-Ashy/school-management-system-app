import { requireAuth } from "@/lib/rbac";
import { school } from "@/lib/school";
import {
  GraduationCap, UserCheck, DollarSign, FileText, Award, Users,
  ArrowRight, type LucideIcon,
} from "lucide-react";
import Link from "next/link";

interface ReportCard { name: string; desc: string; icon: LucideIcon; color: string; iconBg: string; href: string; }

const reports: ReportCard[] = [
  { name: "Student List",        desc: "Complete list of all enrolled students",    icon: GraduationCap, color: "text-blue-600",   iconBg: "bg-blue-50",   href: "/dashboard/reports/students" },
  { name: "Teacher List",        desc: "All teaching staff with assignments",       icon: UserCheck,     color: "text-green-600",  iconBg: "bg-green-50",  href: "/dashboard/reports/teachers" },
  { name: "Fee Collection",      desc: "Fee payments, outstanding, and revenue",    icon: DollarSign,    color: "text-purple-600", iconBg: "bg-purple-50", href: "/dashboard/reports/fees" },
  { name: "Admissions Report",   desc: "All admissions with enrollment dates",      icon: FileText,      color: "text-orange-600", iconBg: "bg-orange-50", href: "/dashboard/reports/admissions" },
  { name: "Scholarships Report", desc: "All scholarships and their financial value", icon: Award,         color: "text-purple-600", iconBg: "bg-purple-50", href: "/dashboard/reports/scholarships" },
  { name: "Parent Accounts",     desc: "All parent / guardian accounts",            icon: Users,         color: "text-red-600",    iconBg: "bg-red-50",    href: "/dashboard/reports/parents" },
];

export default async function ReportsPage() {
  await requireAuth("reports");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-1">{school.name}</p>
        <h1 className="text-2xl font-bold text-navy-900">Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">Generate, export, and print school reports</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r) => {
          const Icon = r.icon;
          return (
            <Link key={r.name} href={r.href} className="card p-5 hover:shadow-card-hover transition-shadow group">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${r.iconBg} ${r.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-navy-900 text-[13px]">{r.name}</h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">{r.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-brand-600 text-xs font-medium">
                View report
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
