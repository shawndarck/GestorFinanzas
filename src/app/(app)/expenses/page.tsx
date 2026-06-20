import { FinancePage } from "@/components/finance-page";
import { expenseFields } from "@/lib/page-config";

export default function ExpensesPage() {
  return <FinancePage title="Gastos" description="Registra gastos en segundos y marca lo reducible o eliminable." endpoint="/api/expenses" fields={expenseFields} columns={["name", "amount", "category", "expenseType", "priority", "expenseDate", "user"]} />;
}
