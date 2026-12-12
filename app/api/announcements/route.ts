import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAnnouncementSchema } from "@/lib/validations/announcement.schema";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, unauthorized, forbidden, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/announcements");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET() {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return new Response(JSON.stringify({ data: announcements }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = createAnnouncementSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const announcement = await prisma.announcement.create({
      data: {
        title: parsed.data.title,
        content: parsed.data.content,
        audience: parsed.data.audience,
        priority: parsed.data.priority ?? "NORMAL",
        isActive: parsed.data.isActive ?? true,
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        createdBy: user.id,
      },
    });
    return created(announcement);
  } catch (e) {
    return serverError(e);
  }
}
