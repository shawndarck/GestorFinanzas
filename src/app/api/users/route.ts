import { prisma } from "@/lib/prisma";
import { AuthService } from "@/lib/auth-service";
import { handleError, json, requireUser } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = await requireUser();
    const users = await prisma.user.findMany({
      where: { householdId: user.householdId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "asc" }
    });
    return json({ items: users });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "ADMIN") throw new Error("No tienes permiso para crear usuarios.");
    const created = await AuthService.createHouseholdUser(user.householdId, await request.json());
    return json({ item: { id: created.id, name: created.name, email: created.email, role: created.role } });
  } catch (error) {
    return handleError(error);
  }
}
