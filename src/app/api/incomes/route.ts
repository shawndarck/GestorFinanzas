import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { incomeSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    const incomes = await prisma.income.findMany({
      where: { householdId: user.householdId },
      include: { user: { select: { name: true } } },
      orderBy: { incomeDate: "desc" }
    });
    return json({ items: incomes });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = incomeSchema.parse(await request.json());
    const income = await prisma.income.create({
      data: {
        ...data,
        userId: data.userId || user.id,
        householdId: user.householdId
      }
    });
    return json({ item: income });
  } catch (error) {
    return handleError(error);
  }
}
