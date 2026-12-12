import { auth } from "@/lib/auth";
import { SubjectService } from "@/lib/services/subject.service";
import { updateSubjectSchema } from "@/lib/validations/subject.schema";
import { canRead, canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { success, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "read" | "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/subjects");
  const permMap = { read: canRead, update: canUpdate, delete: canDelete };
  if (!permMap[perm](session.user.role, mod!)) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("read");
    if (error) return error;

    const subject = await SubjectService.getById(id);
    if (!subject) return notFound("Subject not found");
    return success(subject);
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
    const parsed = updateSubjectSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const subject = await SubjectService.update(parsed.data);
    if (!subject) return notFound("Subject not found");
    return success(subject);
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
      const result = await SubjectService.softDelete(id);
      if (!result) return notFound("Subject not found");
      return success({ message: "Subject deleted successfully" });
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      if (message.includes("teacher")) return badRequest(message, "SUBJECT_IN_USE");
      throw e;
    }
  } catch (e) {
    return serverError(e);
  }
}
