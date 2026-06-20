import { FinancePage } from "@/components/finance-page";
import { budgetFields } from "@/lib/page-config";

export default function BudgetsPage() {
  return <FinancePage title="Presupuestos" description="Define limites mensuales por categoria y detecta excesos." endpoint="/api/budgets" fields={budgetFields} columns={["category", "monthlyLimit", "status", "user"]} />;
}
