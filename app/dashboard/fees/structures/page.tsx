import { requireAuth } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { DollarSign, Plus, ArrowLeft } from "lucide-react";
import { StructureActions } from "./structure-actions";

export default async function FeeStructuresPage() {
  await requireAuth("fees");

  const structures = await prisma.feeStructure.findMany({
    orderBy: { createdAt: "desc" },
    include: { class: { select: { name: true } } },
  });

  const totalMandatory = structures.filter((f) => f.isMandatory).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/dashboard/fees" className="hover:text-brand-600 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Fees
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-navy-900">Fee Structures</h1>
          <p className="text-sm text-gray-500 mt-0.5">{structures.length} structures · {totalMandatory} mandatory</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/fees/payments" className="btn-secondary">Payment History</Link>
          <Link href="/dashboard/fees/structures/new" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Fee Structure
          </Link>
        </div>
      </div>

      <div className="table-wrapper">
        {structures.length === 0 ? (
          <div className="empty-state">
            <DollarSign className="empty-state-icon" />
            <p className="empty-state-text">No fee structures yet</p>
            <Link href="/dashboard/fees/structures/new" className="btn-primary mt-4">+ Create Fee Structure</Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                {["Name", "Class", "Amount", "Mandatory", "Installments", "Due Date", "Actions"].map((h) => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {structures.map((f) => (
                <tr key={f.id} className="table-row">
                  <td className="px-5 py-3.5 font-medium text-navy-900">{f.name}</td>
                  <td className="px-5 py-3.5 text-gray-500">{f.class?.name ?? "All"}</td>
                  <td className="px-5 py-3.5 font-semibold text-navy-900">₦{f.amount.toNumber().toLocaleString()}</td>
                  <td className="px-5 py-3.5">
                    {f.isMandatory
                      ? <span className="badge badge-success">Mandatory</span>
                      : <span className="badge badge-neutral">Optional</span>}
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">{f.isInstallment ? "Yes" : "No"}</td>
                  <td className="px-5 py-3.5 text-gray-500 text-[12px]">{f.dueDate?.toLocaleDateString() ?? "—"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <StructureActions id={f.id} name={f.name} />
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
