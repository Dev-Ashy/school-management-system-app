import { prisma } from "@/lib/prisma";
import type { CreateScholarshipInput, UpdateScholarshipInput } from "@/lib/validations/scholarship.schema";

export interface ScholarshipResult {
  id: string;
  studentId: string | null;
  type: string;
  category: string | null;
  name: string;
  description: string | null;
  sponsor: string | null;
  percentage: number | null;
  amount: number | null;
  startDate: string;
  endDate: string;
  isAutoRenew: boolean;
  reason: string | null;
  status: string;
  approvedBy: string | null;
  sponsorDeceased: boolean;
  sponsorDeathDate: string | null;
  deathBenefitApplied: boolean;
  student: { id: string; admissionNumber: string; firstName: string; lastName: string } | null;
  createdAt: string;
}

type ScholarshipRow = {
  id: string; studentId: string | null; type: string; category: string | null;
  name: string; description: string | null; sponsor: string | null;
  percentage: { toNumber(): number } | null; amount: { toNumber(): number } | null;
  startDate: Date; endDate: Date; isAutoRenew: boolean; reason: string | null;
  status: string; approvedBy: string | null; sponsorDeceased: boolean;
  sponsorDeathDate: Date | null; deathBenefitApplied: boolean;
  student: { id: string; admissionNumber: string; firstName: string; lastName: string } | null;
  createdAt: Date;
};

function format(s: ScholarshipRow): ScholarshipResult {
  return {
    id: s.id,
    studentId: s.studentId,
    type: s.type,
    category: s.category,
    name: s.name,
    description: s.description,
    sponsor: s.sponsor,
    percentage: s.percentage?.toNumber() ?? null,
    amount: s.amount?.toNumber() ?? null,
    startDate: s.startDate.toISOString(),
    endDate: s.endDate.toISOString(),
    isAutoRenew: s.isAutoRenew,
    reason: s.reason,
    status: s.status,
    approvedBy: s.approvedBy,
    sponsorDeceased: s.sponsorDeceased,
    sponsorDeathDate: s.sponsorDeathDate?.toISOString() ?? null,
    deathBenefitApplied: s.deathBenefitApplied,
    student: s.student,
    createdAt: s.createdAt.toISOString(),
  };
}

export const ScholarshipService = {
  async list(filters?: { status?: string; type?: string }) {
    const rows = await prisma.scholarship.findMany({
      where: {
        ...(filters?.status ? { status: filters.status } : {}),
        ...(filters?.type ? { type: filters.type as never } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
      },
    });
    return rows.map(format);
  },

  async getById(id: string) {
    const s = await prisma.scholarship.findUnique({
      where: { id },
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
      },
    });
    return s ? format(s) : null;
  },

  async create(input: CreateScholarshipInput) {
    const isDeathBenefit = input.type === "DEATH_BENEFIT";

    const sponsor = isDeathBenefit ? (input.sponsor ?? input.sponsorName ?? null) : (input.sponsor ?? null);
    const start = input.startDate
      ? new Date(input.startDate)
      : input.deathDate
        ? new Date(input.deathDate)
        : new Date();
    const end = input.endDate
      ? new Date(input.endDate)
      : (() => { const d = new Date(start); d.setFullYear(d.getFullYear() + 1); return d; })();
    const name = input.name ?? (isDeathBenefit ? "Death Benefit Scholarship" : undefined);

    if (!name) throw new Error("Scholarship name is required");

    const s = await prisma.scholarship.create({
      data: {
        studentId: input.studentId || null,
        type: input.type as never,
        category: input.category as never,
        name,
        description: input.description,
        sponsor,
        percentage: input.percentage,
        amount: input.amount,
        startDate: start,
        endDate: end,
        isAutoRenew: input.isAutoRenew ?? false,
        reason: input.reason,
        status: input.status ?? "ACTIVE",
        sponsorDeceased: isDeathBenefit ? true : input.deathDate ? true : false,
        sponsorDeathDate: input.deathDate ? new Date(input.deathDate) : null,
        deathBenefitApplied: isDeathBenefit ? true : false,
      },
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
      },
    });
    return format(s);
  },

  async update(input: UpdateScholarshipInput) {
    const { id, sponsorName, deathDate, ...rest } = input;
    const existing = await prisma.scholarship.findUnique({ where: { id } });
    if (!existing) return null;

    const s = await prisma.scholarship.update({
      where: { id },
      data: {
        ...rest,
        sponsor: sponsorName !== undefined ? sponsorName : rest.sponsor,
        sponsorDeathDate: deathDate !== undefined ? (deathDate ? new Date(deathDate) : null) : undefined,
        startDate: rest.startDate ? new Date(rest.startDate) : undefined,
        endDate: rest.endDate ? new Date(rest.endDate) : undefined,
      },
      include: {
        student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true } },
      },
    });
    return format(s);
  },

  async delete(id: string) {
    const existing = await prisma.scholarship.findUnique({ where: { id } });
    if (!existing) return null;
    await prisma.scholarship.delete({ where: { id } });
    return { id };
  },
};
