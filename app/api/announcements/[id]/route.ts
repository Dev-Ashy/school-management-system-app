import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateAnnouncementSchema } from "@/lib/validations/announcement.schema";
import { canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { badRequest, unauthorized, forbidden, notFound, serverError, success } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/announcements");
  const hasPerm = perm === "update" ? canUpdate(session.user.role, mod!) : canDelete(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: session.user };
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await checkAuth("update");
    if (error) return error;
    const { id } = await params;
    const announcement = await prisma.announcement.findUnique({ where: { id } });
    if (!announcement) return notFound("Announcement not found");
    return success(announcement);
  } catch (e) {
    return serverError(e);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await checkAuth("update");
    if (error) return error;
    const { id } = await params;

    const body = await request.json();
    const parsed = updateAnnouncementSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, expiresAt, ...rest } = parsed.data;
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) return notFound("Announcement not found");

    const announcement = await prisma.announcement.update({
      where: { id },
      data: {
        ...rest,
        expiresAt: expiresAt !== undefined ? (expiresAt ? new Date(expiresAt) : null) : undefined,
      },
    });
    return success(announcement);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await checkAuth("delete");
    if (error) return error;
    const { id } = await params;

    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) return notFound("Announcement not found");

    await prisma.announcement.delete({ where: { id } });
    return success({ id });
  } catch (e) {
    return serverError(e);
  }
}
