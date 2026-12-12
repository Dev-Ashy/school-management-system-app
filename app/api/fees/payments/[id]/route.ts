import { auth } from "@/lib/auth";
import { FeeService } from "@/lib/services/fee.service";
import { canRead, canDelete, getModuleForPath } from "@/lib/rbac";
import { success, unauthorized, forbidden, notFound, serverError } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth(perm: "read" | "delete") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/fees");
  const permMap = { read: canRead, delete: canDelete };
  if (!permMap[perm](session.user.role, mod!)) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("read");
    if (error) return error;

    const payments = await FeeService.listPayments();
    const payment = payments.find((p) => p.id === id);
    if (!payment) return notFound("Payment not found");
    return success(payment);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { error } = await checkAuth("delete");
    if (error) return error;

    const result = await FeeService.refundPayment(id);
    if (!result) return notFound("Payment not found");
    return success({ message: "Payment refunded successfully" });
  } catch (e) {
    return serverError(e);
  }
}
