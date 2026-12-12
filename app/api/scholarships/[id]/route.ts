import { auth } from "@/lib/auth";
import { ScholarshipService } from "@/lib/services/scholarship.service";
import { updateScholarshipSchema } from "@/lib/validations/scholarship.schema";
import { canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { badRequest, unauthorized, forbidden, notFound, serverError, success } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/scholarships");
  const hasPerm = perm === "update" ? canUpdate(session.user.role, mod!) : canDelete(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: session.user };
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await checkAuth("update");
    if (error) return error;
    const { id } = await params;
    const scholarship = await ScholarshipService.getById(id);
    if (!scholarship) return notFound("Scholarship not found");
    return new Response(JSON.stringify({ data: scholarship }), { status: 200 });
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
    const parsed = updateScholarshipSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const scholarship = await ScholarshipService.update(parsed.data);
    if (!scholarship) return notFound("Scholarship not found");
    return success(scholarship);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await checkAuth("delete");
    if (error) return error;
    const { id } = await params;

    const result = await ScholarshipService.delete(id);
    if (!result) return notFound("Scholarship not found");
    return success(result);
  } catch (e) {
    return serverError(e);
  }
}
