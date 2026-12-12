import { auth } from "@/lib/auth";
import { SubjectService } from "@/lib/services/subject.service";
import { createSubjectSchema } from "@/lib/validations/subject.schema";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, unauthorized, forbidden, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/subjects");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET() {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;
    const subjects = await SubjectService.list();
    return new Response(JSON.stringify({ data: subjects }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = createSubjectSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const subject = await SubjectService.create(parsed.data);
    return created(subject);
  } catch (e) {
    return serverError(e);
  }
}
