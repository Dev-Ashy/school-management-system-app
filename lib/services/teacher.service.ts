import { prisma } from "@/lib/prisma";
import type { CreateTeacherInput, UpdateTeacherInput } from "@/lib/validations/teacher.schema";
import type { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

function generateTeacherId(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `TCH-${year}-${random}`;
}

const teacherInclude = {
  user: { select: { id: true, email: true, role: true, isActive: true } },
  assignedSubjects: { select: { id: true, name: true } },
  assignedClasses: { select: { id: true, name: true } },
} as const satisfies Prisma.TeacherInclude;

type TeacherWithRelations = Prisma.TeacherGetPayload<{ include: typeof teacherInclude }>;

export interface TeacherResult {
  id: string;
  teacherId: string;
  employeeId: string | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  gender: string | null;
  qualification: string | null;
  specialization: string | null;
  dateEmployed: string;
  isActive: boolean;
  isSuspended: boolean;
  isClassTeacher: boolean;
  maxWeeklyHours: number;
  user: { id: string; email: string; role: string; isActive: boolean };
  assignedSubjects: { id: string; name: string }[];
  assignedClasses: { id: string; name: string }[];
  createdAt: string;
}

function formatTeacher(t: TeacherWithRelations): TeacherResult {
  return {
    id: t.id,
    teacherId: t.teacherId,
    employeeId: t.employeeId,
    firstName: t.firstName,
    lastName: t.lastName,
    email: t.email ?? t.user.email,
    phone: t.phone,
    address: t.address,
    gender: t.gender,
    qualification: t.qualification,
    specialization: t.specialization,
    dateEmployed: t.dateEmployed.toISOString(),
    isActive: t.isActive,
    isSuspended: t.isSuspended,
    isClassTeacher: t.isClassTeacher,
    maxWeeklyHours: t.maxWeeklyHours,
    user: t.user,
    assignedSubjects: t.assignedSubjects,
    assignedClasses: t.assignedClasses,
    createdAt: t.createdAt.toISOString(),
  };
}

export const TeacherService = {
  async list() {
    const teachers = await prisma.teacher.findMany({
      where: { deletedAt: null },
      include: teacherInclude,
      orderBy: { createdAt: "desc" },
    });
    return teachers.map(formatTeacher);
  },

  async getById(id: string) {
    const teacher = await prisma.teacher.findFirst({
      where: { id, deletedAt: null },
      include: teacherInclude,
    });
    return teacher ? formatTeacher(teacher) : null;
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async create(input: CreateTeacherInput, userId: string) {
    const existingUser = await prisma.user.findUnique({ where: { email: input.email } });
    if (existingUser) throw new Error("EMAIL_EXISTS");

    const teacherId = generateTeacherId();
    const hashedPassword = bcrypt.hashSync(input.password, 12);

    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: `${input.firstName} ${input.lastName}`,
        password: hashedPassword,
        role: "TEACHER",
        phone: input.phone,
      },
    });

    const teacher = await prisma.teacher.create({
      data: {
        userId: user.id,
        teacherId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        address: input.address,
        gender: input.gender,
        qualification: input.qualification,
        specialization: input.specialization,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        dateEmployed: input.dateEmployed ? new Date(input.dateEmployed) : new Date(),
        assignedSubjects: input.subjectIds?.length
          ? { connect: input.subjectIds.map((id) => ({ id })) }
          : undefined,
        assignedClasses: input.classIds?.length
          ? { connect: input.classIds.map((id) => ({ id })) }
          : undefined,
      },
      include: teacherInclude,
    });

    return formatTeacher(teacher);
  },

  async update(input: UpdateTeacherInput, userId: string) {
    const existing = await prisma.teacher.findFirst({
      where: { id: input.id, deletedAt: null },
      include: { user: { select: { id: true } } },
    });
    if (!existing) return null;

    const { id, subjectIds, classIds, ...rest } = input;

    const teacher = await prisma.teacher.update({
      where: { id },
      data: {
        ...rest,
        dateOfBirth: rest.dateOfBirth ? new Date(rest.dateOfBirth) : undefined,
        dateEmployed: rest.dateEmployed ? new Date(rest.dateEmployed) : undefined,
        assignedSubjects: subjectIds
          ? { set: subjectIds.map((sid) => ({ id: sid })) }
          : undefined,
        assignedClasses: classIds
          ? { set: classIds.map((cid) => ({ id: cid })) }
          : undefined,
      },
      include: teacherInclude,
    });

    const userData: Prisma.UserUpdateInput = {
      name: `${teacher.firstName} ${teacher.lastName}`,
      updatedBy: userId,
    };
    if (rest.email && rest.email !== teacher.email) {
      const emailTaken = await prisma.user.findFirst({
        where: { email: rest.email, id: { not: existing.user.id }, deletedAt: null },
      });
      if (emailTaken) throw new Error("EMAIL_EXISTS");
      userData.email = rest.email;
    }
    if (rest.phone) userData.phone = rest.phone;
    if (rest.isActive !== undefined) userData.isActive = rest.isActive;
    if (rest.isSuspended !== undefined) userData.isActive = !rest.isSuspended;

    await prisma.user.update({
      where: { id: existing.user.id },
      data: userData,
    });

    return formatTeacher(teacher);
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async softDelete(id: string, _userId: string) {
    const existing = await prisma.teacher.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) return null;

    await prisma.teacher.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await prisma.user.update({
      where: { id: existing.userId },
      data: { isActive: false },
    });

    return { id };
  },
};
