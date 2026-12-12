import { prisma } from "@/lib/prisma";
import type { CreateGuardianInput, UpdateGuardianInput } from "@/lib/validations/guardian.schema";
import type { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const guardianInclude = {
  children: {
    include: {
      student: { select: { id: true, admissionNumber: true, firstName: true, lastName: true, class: { select: { name: true } } } },
    },
  },
} as const satisfies Prisma.GuardianInclude;

type GuardianWithRelations = Prisma.GuardianGetPayload<{ include: typeof guardianInclude }>;

export interface GuardianResult {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string;
  address: string | null;
  occupation: string | null;
  relationship: string;
  isPrimary: boolean;
  isActive: boolean;
  hasAccount: boolean;
  children: { student: { id: string; admissionNumber: string; firstName: string; lastName: string; class: { name: string } | null } }[];
  createdAt: string;
}

function formatGuardian(g: GuardianWithRelations): GuardianResult {
  return {
    id: g.id,
    firstName: g.firstName,
    lastName: g.lastName,
    email: g.email,
    phone: g.phone,
    address: g.address,
    occupation: g.occupation,
    relationship: g.relationship,
    isPrimary: g.isPrimary,
    isActive: g.isActive,
    hasAccount: Boolean(g.userId),
    children: g.children ?? [],
    createdAt: g.createdAt.toISOString(),
  };
}

export const GuardianService = {
  async list() {
    const guardians = await prisma.guardian.findMany({
      where: { deletedAt: null },
      include: guardianInclude,
      orderBy: { createdAt: "desc" },
    });
    return guardians.map(formatGuardian);
  },

  async getById(id: string) {
    const guardian = await prisma.guardian.findFirst({
      where: { id, deletedAt: null },
      include: guardianInclude,
    });
    return guardian ? formatGuardian(guardian) : null;
  },

  async create(input: CreateGuardianInput, userId: string) {
    const { createAccount, password, studentIds, ...data } = input;

    let linkedUserId: string | null = null;

    if (createAccount) {
      if (!data.email) {
        throw new Error("An email is required to create a parent login account");
      }
      const hashedPassword = bcrypt.hashSync(password ?? "password123", 12);
      const user = await prisma.user.create({
        data: {
          email: data.email!,
          name: `${data.firstName} ${data.lastName}`,
          password: hashedPassword,
          role: "PARENT",
          phone: data.phone,
          createdBy: userId,
        },
      });
      linkedUserId = user.id;
    }

    const guardian = await prisma.guardian.create({
      data: {
        ...data,
        email: data.email || null,
        userId: linkedUserId,
        children: studentIds?.length
          ? { create: studentIds.map((sid) => ({ studentId: sid })) }
          : undefined,
      },
      include: guardianInclude,
    });

    return formatGuardian(guardian);
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async update(input: UpdateGuardianInput, userId: string) {
    const existing = await prisma.guardian.findFirst({
      where: { id: input.id, deletedAt: null },
    });
    if (!existing) return null;

    const { id, studentIds, ...rest } = input;

    if (studentIds) {
      await prisma.studentGuardian.deleteMany({ where: { guardianId: id } });
    }

    const guardian = await prisma.guardian.update({
      where: { id },
      data: {
        ...rest,
        email: rest.email ? rest.email || null : undefined,
        children: studentIds
          ? { create: studentIds.map((sid) => ({ studentId: sid })) }
          : undefined,
      },
      include: guardianInclude,
    });

    return formatGuardian(guardian);
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async softDelete(id: string, _userId: string) {
    const existing = await prisma.guardian.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) return null;

    await prisma.guardian.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    if (existing.userId) {
      await prisma.user.update({
        where: { id: existing.userId },
        data: { isActive: false },
      });
    }

    return { id };
  },
};
