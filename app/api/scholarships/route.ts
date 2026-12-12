import { auth } from "@/lib/auth";
import { ScholarshipService } from "@/lib/services/scholarship.service";
import { createScholarshipSchema } from "@/lib/validations/scholarship.schema";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, unauthorized, forbidden, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/scholarships");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET() {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;
    const data = await ScholarshipService.list();
    return new Response(JSON.stringify({ data }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = createScholarshipSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const scholarship = await ScholarshipService.create({ ...parsed.data, approvedBy: user.id });
    return created(scholarship);
  } catch (e) {
    return serverError(e);
  }
}
