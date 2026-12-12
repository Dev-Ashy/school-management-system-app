import { auth } from "@/lib/auth";
import { TeacherService } from "@/lib/services/teacher.service";
import { updateTeacherSchema } from "@/lib/validations/teacher.schema";
import { canRead, canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { success, badRequest, unauthorized, forbidden, notFound, serverError, conflict } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "read" | "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/teachers");
  const permMap = { read: canRead, update: canUpdate, delete: canDelete };
  if (!permMap[perm](session.user.role, mod!)) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("read");
    if (error) return error;

    const teacher = await TeacherService.getById(id);
    if (!teacher) return notFound("Teacher not found");
    return success(teacher);
  } catch (e) {
    return serverError(e);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error, user } = await checkAuth("update");
    if (error) return error;

    const body = await request.json();
    const parsed = updateTeacherSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const teacher = await TeacherService.update(parsed.data, user!.id);
    if (!teacher) return notFound("Teacher not found");
    return success(teacher);
  } catch (e) {
    if (e instanceof Error && e.message === "EMAIL_EXISTS") {
      return conflict("A user with this email already exists.");
    }
    return serverError(e);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error, user } = await checkAuth("delete");
    if (error) return error;

    const result = await TeacherService.softDelete(id, user!.id);
    if (!result) return notFound("Teacher not found");
    return success({ message: "Teacher deleted successfully" });
  } catch (e) {
    return serverError(e);
  }
}
