import { FinancePage } from "@/components/finance-page";
import { debtFields } from "@/lib/page-config";

export default function DebtsPage() {
  return <FinancePage title="Deudas" description="Ordena cuotas, saldos, urgencias y fechas de pago." endpoint="/api/debts" fields={debtFields} columns={["name", "entity", "pendingAmount", "monthlyPayment", "urgencyLevel", "status", "user"]} />;
}
