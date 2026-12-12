import { auth } from "@/lib/auth";
import { TeacherService } from "@/lib/services/teacher.service";
import { createTeacherSchema } from "@/lib/validations/teacher.schema";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, unauthorized, forbidden, serverError, conflict } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/teachers");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET() {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;
    const teachers = await TeacherService.list();
    return new Response(JSON.stringify({ data: teachers }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = createTeacherSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const teacher = await TeacherService.create(parsed.data, user!.id);
    return created(teacher);
  } catch (e) {
    if (e instanceof Error && e.message === "EMAIL_EXISTS") {
      return conflict("A user with this email already exists. Use a different email or update the existing account.");
    }
    return serverError(e);
  }
}
