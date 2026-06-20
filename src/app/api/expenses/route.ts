import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { expenseSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    const expenses = await prisma.expense.findMany({
      where: { householdId: user.householdId },
      include: { user: { select: { name: true } } },
      orderBy: { expenseDate: "desc" }
    });
    return json({ items: expenses });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = expenseSchema.parse(await request.json());
    const expense = await prisma.expense.create({
      data: { ...data, userId: data.userId || user.id, householdId: user.householdId }
    });
    return json({ item: expense });
  } catch (error) {
    return handleError(error);
  }
}
