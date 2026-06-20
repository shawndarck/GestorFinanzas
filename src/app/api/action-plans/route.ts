import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { FinancialAnalysisService } from "@/lib/financial-analysis-service";

export async function GET() {
  try {
    const user = await requireUser();
    const [incomes, expenses, debts, budgets, savedPlans] = await Promise.all([
      prisma.income.findMany({ where: { householdId: user.householdId } }),
      prisma.expense.findMany({ where: { householdId: user.householdId } }),
      prisma.debt.findMany({ where: { householdId: user.householdId } }),
      prisma.budget.findMany({ where: { householdId: user.householdId } }),
      prisma.actionPlan.findMany({ where: { householdId: user.householdId }, include: { items: true }, orderBy: { createdAt: "desc" } })
    ]);
    const analysis = FinancialAnalysisService.analyze({ incomes, expenses, debts, budgets });
    return json({ generated: analysis.actionPlan, saved: savedPlans });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST() {
  try {
    const user = await requireUser();
    const [incomes, expenses, debts, budgets] = await Promise.all([
      prisma.income.findMany({ where: { householdId: user.householdId } }),
      prisma.expense.findMany({ where: { householdId: user.householdId } }),
      prisma.debt.findMany({ where: { householdId: user.householdId } }),
      prisma.budget.findMany({ where: { householdId: user.householdId } })
    ]);
    const analysis = FinancialAnalysisService.analyze({ incomes, expenses, debts, budgets });
    const plan = await prisma.actionPlan.create({
      data: {
        householdId: user.householdId,
        userId: user.id,
        title: analysis.actionPlan.title,
        objective: analysis.actionPlan.objective,
        items: {
          create: analysis.actionPlan.actions.map((action) => ({
            description: action.description,
            priority: action.priority,
            estimatedSaving: action.estimatedSaving,
            category: action.category,
            dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
          }))
        }
      },
      include: { items: true }
    });
    return json({ item: plan });
  } catch (error) {
    return handleError(error);
  }
}
