import { SimpleListPage } from "@/components/insight-pages";

export default function AlertsPage() {
  return <SimpleListPage title="Alertas" description="Riesgos, pagos proximos, presupuestos excedidos y senales criticas." endpoint="/api/alerts" mode="alerts" />;
}
