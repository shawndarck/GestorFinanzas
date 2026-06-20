import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { debtSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    const debts = await prisma.debt.findMany({
      where: { householdId: user.householdId },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" }
    });
    return json({ items: debts });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = debtSchema.parse(await request.json());
    const debt = await prisma.debt.create({
      data: { ...data, userId: data.userId || user.id, householdId: user.householdId }
    });
    return json({ item: debt });
  } catch (error) {
    return handleError(error);
  }
}
