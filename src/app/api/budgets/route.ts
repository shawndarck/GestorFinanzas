import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { budgetSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    const budgets = await prisma.budget.findMany({
      where: { householdId: user.householdId },
      include: { user: { select: { name: true } } },
      orderBy: { category: "asc" }
    });
    return json({ items: budgets });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = budgetSchema.parse(await request.json());
    const budget = await prisma.budget.create({
      data: { ...data, householdId: user.householdId, userId: data.userId || null }
    });
    return json({ item: budget });
  } catch (error) {
    return handleError(error);
  }
}
