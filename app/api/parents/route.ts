import { auth } from "@/lib/auth";
import { GuardianService } from "@/lib/services/guardian.service";
import { createGuardianSchema } from "@/lib/validations/guardian.schema";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, unauthorized, forbidden, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/parents");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET() {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;
    const guardians = await GuardianService.list();
    return new Response(JSON.stringify({ data: guardians }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = createGuardianSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const guardian = await GuardianService.create(parsed.data, user!.id);
    return created(guardian);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (message.includes("email")) return badRequest(message);
    return serverError(e);
  }
}
