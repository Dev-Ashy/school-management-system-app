import { auth } from "@/lib/auth";
import { ClassService } from "@/lib/services/class.service";
import { updateClassSchema } from "@/lib/validations/class.schema";
import { canRead, canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { success, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "read" | "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/classes");
  const permMap = { read: canRead, update: canUpdate, delete: canDelete };
  if (!permMap[perm](session.user.role, mod!)) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("read");
    if (error) return error;

    const cls = await ClassService.getById(id);
    if (!cls) return notFound("Class not found");
    return success(cls);
  } catch (e) {
    return serverError(e);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("update");
    if (error) return error;

    const body = await request.json();
    const parsed = updateClassSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const cls = await ClassService.update(parsed.data);
    if (!cls) return notFound("Class not found");
    return success(cls);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("delete");
    if (error) return error;

    try {
      const result = await ClassService.softDelete(id);
      if (!result) return notFound("Class not found");
      return success({ message: "Class deleted successfully" });
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      if (message.includes("student")) return badRequest(message, "CLASS_IN_USE");
      throw e;
    }
  } catch (e) {
    return serverError(e);
  }
}
