import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canCreate, canRead, getModuleForPath } from "@/lib/rbac";
import { created, badRequest, conflict, unauthorized, forbidden, serverError } from "@/lib/utils/api-response";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const runtime = "nodejs";

const createUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "PRINCIPAL", "VICE_PRINCIPAL", "BURSAR", "TEACHER", "PARENT", "RECEPTIONIST", "LIBRARIAN"]),
  phone: z.string().max(20).optional(),
});

async function checkAuth(perm: "create" | "read") {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/users");
  const hasPerm = perm === "create" ? canCreate(session.user.role, mod!) : canRead(session.user.role, mod!);
  if (!hasPerm) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

export async function GET() {
  try {
    const { error } = await checkAuth("read");
    if (error) return error;

    const users = await prisma.user.findMany({
      where: { role: { not: "SUPER_OWNER" }, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true, name: true, email: true, role: true, phone: true, isActive: true,
        createdAt: true, updatedAt: true,
      },
    });
    return new Response(JSON.stringify({ data: users }), { status: 200 });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  try {
    const { error, user } = await checkAuth("create");
    if (error) return error;

    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0]?.message ?? "Invalid input");

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) return conflict("A user with this email already exists");

    const hashedPassword = bcrypt.hashSync(parsed.data.password, 12);

    const newUser = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: hashedPassword,
        role: parsed.data.role,
        phone: parsed.data.phone,
        createdBy: user.id,
      },
      select: {
        id: true, name: true, email: true, role: true, phone: true, isActive: true, createdAt: true,
      },
    });

    return created(newUser);
  } catch (e) {
    return serverError(e);
  }
}
