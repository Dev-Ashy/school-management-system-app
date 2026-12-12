import { prisma } from "@/lib/prisma";
import type { CreateSubjectInput, UpdateSubjectInput } from "@/lib/validations/subject.schema";
import type { Prisma } from "@prisma/client";

const subjectInclude = {
  class: { select: { id: true, name: true } },
  department: { select: { id: true, name: true } },
  _count: { select: { teachers: true } },
} as const satisfies Prisma.SubjectInclude;

type SubjectWithRelations = Prisma.SubjectGetPayload<{ include: typeof subjectInclude }>;

export interface SubjectResult {
  id: string;
  name: string;
  code: string | null;
  classId: string | null;
  class: { id: string; name: string } | null;
  department: { id: string; name: string } | null;
  _count: { teachers: number };
  createdAt: string;
}

function formatSubject(s: SubjectWithRelations): SubjectResult {
  return {
    id: s.id,
    name: s.name,
    code: s.code,
    classId: s.classId,
    class: s.class,
    department: s.department,
    _count: s._count,
    createdAt: s.createdAt.toISOString(),
  };
}

export const SubjectService = {
  async list() {
    const subjects = await prisma.subject.findMany({
      orderBy: { name: "asc" },
      include: subjectInclude,
    });
    return subjects.map(formatSubject);
  },

  async getById(id: string) {
    const subject = await prisma.subject.findUnique({ where: { id }, include: subjectInclude });
    return subject ? formatSubject(subject) : null;
  },

  async create(input: CreateSubjectInput) {
    const subject = await prisma.subject.create({
      data: {
        name: input.name,
        code: input.code || null,
        classId: input.classId || null,
      },
      include: subjectInclude,
    });
    return formatSubject(subject);
  },

  async update(input: UpdateSubjectInput) {
    const { id, ...rest } = input;
    const existing = await prisma.subject.findUnique({ where: { id } });
    if (!existing) return null;

    const subject = await prisma.subject.update({
      where: { id },
      data: {
        ...rest,
        code: rest.code === "" ? null : rest.code,
        classId: rest.classId === "" ? null : rest.classId,
      },
      include: subjectInclude,
    });
    return formatSubject(subject);
  },

  async softDelete(id: string) {
    const existing = await prisma.subject.findUnique({ where: { id } });
    if (!existing) return null;

    const hasTeachers = await prisma.teacher.count({ where: { assignedSubjects: { some: { id } } } });
    if (hasTeachers > 0) {
      throw new Error(`Cannot delete subject "${existing.name}" - it is assigned to ${hasTeachers} teacher(s)`);
    }

    await prisma.subject.delete({ where: { id } });
    return { id };
  },
};
