import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = await requireUser();
    const users = await prisma.user.findMany({
      where: { householdId: user.householdId },
      select: { id: true, name: true, email: true, role: true }
    });
    return json({ users, currentUser: user });
  } catch (error) {
    return handleError(error);
  }
}
