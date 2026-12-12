import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canConfigure, getModuleForPath } from "@/lib/rbac";
import { unauthorized, forbidden, serverError, success } from "@/lib/utils/api-response";

export const runtime = "nodejs";

async function checkAuth() {
  const session = await auth();
  if (!session?.user?.id) return { error: unauthorized(), user: null };
  const mod = getModuleForPath("/dashboard/settings");
  if (!canConfigure(session.user.role, mod!)) return { error: forbidden(), user: null };
  return { error: null, user: { id: session.user.id, role: session.user.role } };
}

const DEFAULTS: Record<string, string> = {
  schoolName: "Ambassador Global Academy",
  shortName: "AGA",
  initials: "AGA",
  schoolEmail: "info@ambassadorglobalacademy.edu.ng",
  schoolPhone: "+234 803 456 7890",
  website: "https://ambassadorglobalacademy.edu.ng",
  address: "KM 42, Benin-Ore Expressway, Okada, Edo State",
  motto: "Excellence, Integrity, Service",
  currentSession: "2025/2026",
  currentTerm: "1st Term",
  nextTermBegins: "",
};

export async function GET() {
  try {
    const { error } = await checkAuth();
    if (error) return error;

    const rows = await prisma.schoolSetting.findMany();
    const settings = { ...DEFAULTS };
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return success(settings);
  } catch (e) {
    return serverError(e);
  }
}

export async function PUT(request: Request) {
  try {
    const { error, user } = await checkAuth();
    if (error) return error;

    const body = await request.json();
    const entries = Object.entries(body).filter(([, v]) => typeof v === "string");

    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.schoolSetting.upsert({
          where: { key },
          update: { value: value as string },
          create: { key, value: value as string },
        })
      )
    );

    return success({ updated: entries.length, by: user.id });
  } catch (e) {
    return serverError(e);
  }
}
