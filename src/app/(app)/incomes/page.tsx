import { FinancePage } from "@/components/finance-page";
import { incomeFields } from "@/lib/page-config";

export default function IncomesPage() {
  return <FinancePage title="Ingresos" description="Registra salarios, ingresos ocasionales, ventas o trabajos extra." endpoint="/api/incomes" fields={incomeFields} columns={["name", "amount", "frequency", "incomeDate", "user"]} />;
}
