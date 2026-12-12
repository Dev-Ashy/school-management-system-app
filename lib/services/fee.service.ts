import { prisma } from "@/lib/prisma";
import type { CreateFeeStructureInput, UpdateFeeStructureInput, RecordPaymentInput } from "@/lib/validations/fee.schema";

export interface FeeStructureResult {
  id: string;
  name: string;
  classId: string | null;
  amount: number;
  isMandatory: boolean;
  isInstallment: boolean;
  description: string | null;
  dueDate: string | null;
  lateFee: number | null;
  class: { id: string; name: string } | null;
  createdAt: string;
}

function formatStructure(s: {
  id: string; name: string; classId: string | null; amount: { toNumber(): number };
  isMandatory: boolean; isInstallment: boolean; description: string | null;
  dueDate: Date | null; lateFee: { toNumber(): number } | null;
  class: { id: string; name: string } | null; createdAt: Date;
}): FeeStructureResult {
  return {
    id: s.id,
    name: s.name,
    classId: s.classId,
    amount: s.amount.toNumber(),
    isMandatory: s.isMandatory,
    isInstallment: s.isInstallment,
    description: s.description,
    dueDate: s.dueDate?.toISOString() ?? null,
    lateFee: s.lateFee?.toNumber() ?? null,
    class: s.class,
    createdAt: s.createdAt.toISOString(),
  };
}

export const FeeService = {
  async listStructures() {
    const structures = await prisma.feeStructure.findMany({
      orderBy: { createdAt: "desc" },
      include: { class: { select: { id: true, name: true } } },
    });
    return structures.map(formatStructure);
  },

  async getStructure(id: string) {
    const s = await prisma.feeStructure.findUnique({
      where: { id },
      include: { class: { select: { id: true, name: true } } },
    });
    return s ? formatStructure(s) : null;
  },

  async createStructure(input: CreateFeeStructureInput) {
    const s = await prisma.feeStructure.create({
      data: {
        name: input.name,
        amount: input.amount,
        classId: input.classId || null,
        isMandatory: input.isMandatory ?? true,
        isInstallment: input.isInstallment ?? false,
        description: input.description,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        lateFee: input.lateFee,
      },
      include: { class: { select: { id: true, name: true } } },
    });
    return formatStructure(s);
  },

  async updateStructure(input: UpdateFeeStructureInput) {
    const { id, ...rest } = input;
    const existing = await prisma.feeStructure.findUnique({ where: { id } });
    if (!existing) return null;

    const s = await prisma.feeStructure.update({
      where: { id },
      data: {
        ...rest,
        classId: rest.classId === "" ? null : rest.classId,
        dueDate: rest.dueDate ? new Date(rest.dueDate) : undefined,
      },
      include: { class: { select: { id: true, name: true } } },
    });
    return formatStructure(s);
  },

  async deleteStructure(id: string) {
    const existing = await prisma.feeStructure.findUnique({ where: { id } });
    if (!existing) return null;

    const hasPayments = await prisma.feePayment.count({ where: { feeId: id } });
    if (hasPayments > 0) {
      throw new Error(`Cannot delete fee structure "${existing.name}" - ${hasPayments} payment(s) are linked to it`);
    }

    await prisma.feeStructure.delete({ where: { id } });
    return { id };
  },

  async listPayments(filters?: { studentId?: string; status?: string }) {
    const payments = await prisma.feePayment.findMany({
      where: {
        ...(filters?.studentId ? { studentId: filters.studentId } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      orderBy: { paidDate: "desc" },
      take: 200,
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
        fee: { select: { id: true, name: true } },
      },
    });
    return payments.map((p) => ({
      id: p.id,
      studentId: p.studentId,
      feeId: p.feeId,
      student: p.student,
      fee: p.fee,
      amount: p.amount.toNumber(),
      paidAmount: p.paidAmount.toNumber(),
      balance: p.balance.toNumber(),
      paymentMethod: p.paymentMethod,
      reference: p.reference,
      status: p.status,
      receiptNumber: p.receiptNumber,
      isRefunded: p.isRefunded,
      paidDate: p.paidDate.toISOString(),
      notes: p.notes,
    }));
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async recordPayment(input: RecordPaymentInput, userId: string) {
    const amountPaid = input.amount;
    let totalAmount = amountPaid;
    const feeId = input.feeId;

    if (input.feeId) {
      const structure = await prisma.feeStructure.findUnique({ where: { id: input.feeId } });
      if (structure) totalAmount = structure.amount.toNumber();
    }

    const balance = Math.max(0, totalAmount - amountPaid);
    const status = balance <= 0 ? "PAID" : "PARTIAL";
    const receiptNumber = `RCP-${Date.now()}`;

    const payment = await prisma.feePayment.create({
      data: {
        studentId: input.studentId,
        feeId,
        amount: totalAmount,
        paidAmount: amountPaid,
        balance,
        status,
        paymentMethod: input.paymentMethod,
        reference: input.reference,
        notes: input.notes,
        receiptNumber,
        paidDate: new Date(),
      },
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
        fee: { select: { id: true, name: true } },
      },
    });

    return {
      id: payment.id,
      receiptNumber,
      status,
      paidAmount: payment.paidAmount.toNumber(),
      balance: payment.balance.toNumber(),
    };
  },

  async refundPayment(id: string) {
    const existing = await prisma.feePayment.findUnique({ where: { id } });
    if (!existing) return null;

    const payment = await prisma.feePayment.update({
      where: { id },
      data: {
        isRefunded: true,
        status: "REFUNDED",
        refundDate: new Date(),
        refundReason: "Refunded by administrator",
      },
    });

    return { id: payment.id };
  },
};
