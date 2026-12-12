import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { badRequest, conflict, unauthorized, forbidden, notFound, serverError, success } from "@/lib/utils/api-response";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const runtime = "nodejs";

const updateUserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Name is required").max(100).optional(),
  email: z.string().email("Valid email is required").optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "PRINCIPAL", "VICE_PRINCIPAL", "BURSAR", "TEACHER", "PARENT", "RECEPTIONIST", "LIBRARIAN"]).optional(),
  phone: z.string().max(20).nullable().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  isActive: z.boolean().optional(),
});

async function checkAuth(perm: "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/users");
  const hasPerm = perm === "update" ? canUpdate(session.user.role, mod!) : canDelete(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await checkAuth("update");
    if (error) return error;
    const { id } = await params;

    const user = await prisma.user.findFirst({
      where: { id, role: { not: "SUPER_OWNER" }, deletedAt: null },
      select: {
        id: true, name: true, email: true, role: true, phone: true, isActive: true,
        createdAt: true, updatedAt: true,
      },
    });
    if (!user) return notFound("User not found");
    return success(user);
  } catch (e) {
    return serverError(e);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error, user: actor } = await checkAuth("update");
    if (error) return error;
    const { id } = await params;

    const body = await request.json();
    const parsed = updateUserSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const existing = await prisma.user.findFirst({
      where: { id, role: { not: "SUPER_OWNER" }, deletedAt: null },
    });
    if (!existing) return notFound("User not found");

    if (actor.id === id && parsed.data.isActive === false) {
      return badRequest("You cannot deactivate your own account");
    }
    if (parsed.data.email && parsed.data.email !== existing.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email: parsed.data.email } });
      if (emailTaken) return conflict("A user with this email already exists");
    }

    const { password, ...rest } = parsed.data;

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...rest,
        ...(password ? { password: bcrypt.hashSync(password, 12) } : {}),
        updatedBy: actor.id,
      },
      select: {
        id: true, name: true, email: true, role: true, phone: true, isActive: true,
        createdAt: true, updatedAt: true,
      },
    });

    return success(updated);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error, user } = await checkAuth("delete");
    if (error) return error;
    const { id } = await params;

    if (user.id === id) return badRequest("You cannot delete your own account");

    const existing = await prisma.user.findFirst({
      where: { id, role: { not: "SUPER_OWNER" }, deletedAt: null },
    });
    if (!existing) return notFound("User not found");

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false, updatedBy: user.id },
    });

    return success({ id });
  } catch (e) {
    return serverError(e);
  }
}
