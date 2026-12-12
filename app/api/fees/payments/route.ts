import { auth } from "@/lib/auth";
import { FeeService } from "@/lib/services/fee.service";
import { recordPaymentSchema } from "@/lib/validations/fee.schema";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, unauthorized, forbidden, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/fees");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(request: Request) {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("student") ?? undefined;
    const status = searchParams.get("status") ?? undefined;

    const payments = await FeeService.listPayments({ studentId, status });
    return new Response(JSON.stringify({ data: payments }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = recordPaymentSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const payment = await FeeService.recordPayment(parsed.data, user!.id);
    return created(payment);
  } catch (e) {
    return serverError(e);
  }
}
