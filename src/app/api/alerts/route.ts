import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { FinancialAnalysisService } from "@/lib/financial-analysis-service";

export async function GET() {
  try {
    const user = await requireUser();
    const [incomes, expenses, debts, budgets, savedAlerts] = await Promise.all([
      prisma.income.findMany({ where: { householdId: user.householdId } }),
      prisma.expense.findMany({ where: { householdId: user.householdId } }),
      prisma.debt.findMany({ where: { householdId: user.householdId } }),
      prisma.budget.findMany({ where: { householdId: user.householdId } }),
      prisma.alert.findMany({ where: { householdId: user.householdId }, orderBy: { createdAt: "desc" } })
    ]);
    const analysis = FinancialAnalysisService.analyze({ incomes, expenses, debts, budgets });
    return json({ items: [...analysis.alerts, ...savedAlerts] });
  } catch (error) {
    return handleError(error);
  }
}
