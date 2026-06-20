import { prisma } from "@/lib/prisma";
import { handleError, requireUser } from "@/lib/api-utils";
import { FinancialAnalysisService } from "@/lib/financial-analysis-service";
import { ReportService } from "@/lib/report-service";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const format = url.searchParams.get("format") ?? "pdf";
    const [incomes, expenses, debts, budgets, alerts, recommendations] = await Promise.all([
      prisma.income.findMany({ where: { householdId: user.householdId } }),
      prisma.expense.findMany({ where: { householdId: user.householdId } }),
      prisma.debt.findMany({ where: { householdId: user.householdId } }),
      prisma.budget.findMany({ where: { householdId: user.householdId } }),
      prisma.alert.findMany({ where: { householdId: user.householdId } }),
      prisma.financialRecommendation.findMany({ where: { householdId: user.householdId } })
    ]);
    const analysis = FinancialAnalysisService.analyze({ incomes, expenses, debts, budgets });
    const rows = { incomes, expenses, debts, budgets, alerts, recommendations };

    if (format === "csv") {
      const csv = ReportService.generateCsvReport({ analysis, rows });
      return new Response(csv, {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": "attachment; filename=finansmart-reporte.csv"
        }
      });
    }

    if (format === "xlsx") {
      const buffer = await ReportService.generateExcelReport({ analysis, rows });
      return new Response(buffer, {
        headers: {
          "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "content-disposition": "attachment; filename=finansmart-reporte.xlsx"
        }
      });
    }

    const pdf = await ReportService.generatePdfReport({ analysis, rows });
    return new Response(pdf, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": "attachment; filename=finansmart-reporte.pdf"
      }
    });
  } catch (error) {
    return handleError(error);
  }
}
