import { auth } from "@/lib/auth";
import { FeeService } from "@/lib/services/fee.service";
import { updateFeeStructureSchema } from "@/lib/validations/fee.schema";
import { canRead, canUpdate, canDelete, getModuleForPath } from "@/lib/rbac";
import { success, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "read" | "update" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/fees");
  const permMap = { read: canRead, update: canUpdate, delete: canDelete };
  if (!permMap[perm](session.user.role, mod!)) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("read");
    if (error) return error;

    const structure = await FeeService.getStructure(id);
    if (!structure) return notFound("Fee structure not found");
    return success(structure);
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
    const parsed = updateFeeStructureSchema.safeParse({ ...body, id });
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const structure = await FeeService.updateStructure(parsed.data);
    if (!structure) return notFound("Fee structure not found");
    return success(structure);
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
      const result = await FeeService.deleteStructure(id);
      if (!result) return notFound("Fee structure not found");
      return success({ message: "Fee structure deleted successfully" });
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      if (message.includes("payment")) return badRequest(message, "FEE_IN_USE");
      throw e;
    }
  } catch (e) {
    return serverError(e);
  }
}
