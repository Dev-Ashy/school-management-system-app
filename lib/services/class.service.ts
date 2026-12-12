import { prisma } from "@/lib/prisma";
import type { CreateClassInput, UpdateClassInput } from "@/lib/validations/class.schema";
import type { Prisma } from "@prisma/client";

const classInclude = {
  streams: { select: { id: true, name: true }, orderBy: { name: "asc" } },
  _count: { select: { students: true, subjects: true, teachers: true } },
} as const satisfies Prisma.SchoolClassInclude;

type ClassWithRelations = Prisma.SchoolClassGetPayload<{ include: typeof classInclude }>;

export interface ClassResult {
  id: string;
  name: string;
  category: string;
  order: number;
  streams: { id: string; name: string }[];
  _count: { students: number; subjects: number; teachers: number };
  createdAt: string;
}

function formatClass(c: ClassWithRelations): ClassResult {
  return {
    id: c.id,
    name: c.name,
    category: c.category,
    order: c.order,
    streams: c.streams,
    _count: c._count,
    createdAt: c.createdAt.toISOString(),
  };
}

export const ClassService = {
  async list() {
    const classes = await prisma.schoolClass.findMany({
      orderBy: { order: "asc" },
      include: classInclude,
    });
    return classes.map(formatClass);
  },

  async getById(id: string) {
    const cls = await prisma.schoolClass.findUnique({
      where: { id },
      include: classInclude,
    });
    return cls ? formatClass(cls) : null;
  },

  async create(input: CreateClassInput) {
    const { streamNames, ...data } = input;
    const cls = await prisma.schoolClass.create({
      data: {
        ...data,
        streams: streamNames?.length
          ? { create: streamNames.map((name) => ({ name })) }
          : undefined,
      },
      include: classInclude,
    });
    return formatClass(cls);
  },

  async update(input: UpdateClassInput) {
    const { id, streamNames, ...rest } = input;
    const existing = await prisma.schoolClass.findUnique({ where: { id } });
    if (!existing) return null;

    if (streamNames) {
      await prisma.stream.deleteMany({ where: { classId: id } });
    }

    const cls = await prisma.schoolClass.update({
      where: { id },
      data: {
        ...rest,
        streams: streamNames
          ? { create: streamNames.map((name) => ({ name })) }
          : undefined,
      },
      include: classInclude,
    });
    return formatClass(cls);
  },

  async softDelete(id: string) {
    const existing = await prisma.schoolClass.findUnique({ where: { id } });
    if (!existing) return null;

    const hasStudents = await prisma.student.count({ where: { classId: id, deletedAt: null } });
    if (hasStudents > 0) {
      throw new Error(`Cannot delete class "${existing.name}" - ${hasStudents} student(s) are enrolled`);
    }

    await prisma.stream.deleteMany({ where: { classId: id } });
    await prisma.schoolClass.delete({ where: { id } });
    return { id };
  },
};
