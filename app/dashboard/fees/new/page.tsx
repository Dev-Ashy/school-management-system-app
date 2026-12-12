"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { showToast } from "@/components/ui/Toast";

interface StudentOption { id: string; admissionNumber: string; firstName: string; lastName: string; }
interface FeeOption { id: string; name: string; amount: number; }

export default function RecordPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preStudent = searchParams.get("student");

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [fees, setFees] = useState<FeeOption[]>([]);

  const [form, setForm] = useState({
    studentId: preStudent ?? "",
    feeId: "",
    amount: "",
    paymentMethod: "Cash",
    reference: "",
    notes: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/students?pageSize=100").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/fees").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([sRes, fRes]) => {
      setStudents((sRes.data ?? []).map((s: { id: string; admissionNumber: string; firstName: string; lastName: string }) => ({
        id: s.id, admissionNumber: s.admissionNumber, firstName: s.firstName, lastName: s.lastName,
      })));
      setFees((fRes.data ?? []).map((f: { id: string; name: string; amount: number }) => ({
        id: f.id, name: f.name, amount: f.amount,
      })));
    }).finally(() => setLoadingData(false));
  }, []);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!form.studentId) newErrors.studentId = "Student is required";
    if (!form.amount || Number(form.amount) <= 0) newErrors.amount = "Amount is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/fees/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: form.studentId,
          feeId: form.feeId || null,
          amount: Number(form.amount),
          paymentMethod: form.paymentMethod,
          reference: form.reference || undefined,
          notes: form.notes || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || data.message || "Failed to record payment");

      showToast("success", `Payment recorded — Receipt ${data.data?.receiptNumber ?? ""}`);
      router.push("/dashboard/fees/payments");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 ${
      errors[field] ? "border-red-500" : "border-gray-300"
    }`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Record Payment</h1>
        <p className="text-gray-500 mt-0.5">Record a fee payment from a student</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
            <select value={form.studentId} onChange={(e) => updateField("studentId", e.target.value)} className={inputClass("studentId")} disabled={loadingData}>
              <option value="">{loadingData ? "Loading..." : "Select student"}</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.admissionNumber} — {s.firstName} {s.lastName}</option>)}
            </select>
            {errors.studentId && <p className="text-xs text-red-500 mt-1">{errors.studentId}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fee Structure</label>
            <select value={form.feeId} onChange={(e) => updateField("feeId", e.target.value)} className={inputClass("feeId")} disabled={loadingData}>
              <option value="">General payment</option>
              {fees.map((f) => <option key={f.id} value={f.id}>{f.name} — ₦{f.amount.toLocaleString()}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₦) *</label>
            <input type="number" min="0" required value={form.amount} onChange={(e) => updateField("amount", e.target.value)} placeholder="e.g. 50000" className={inputClass("amount")} />
            {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select value={form.paymentMethod} onChange={(e) => updateField("paymentMethod", e.target.value)} className={inputClass("paymentMethod")}>
              <option value="Cash">Cash</option>
              <option value="Transfer">Transfer</option>
              <option value="Cheque">Cheque</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reference / Teller No.</label>
            <input value={form.reference} onChange={(e) => updateField("reference", e.target.value)} placeholder="Optional reference" className={inputClass("reference")} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => updateField("notes", e.target.value)} placeholder="Optional notes" className={inputClass("notes")} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Recording..." : "Record Payment"}
          </button>
        </div>
      </form>
    </div>
  );
}
