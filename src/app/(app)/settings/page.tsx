import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="space-y-5 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">Ajustes</h1>
        <p className="mt-1 text-sm text-foreground/65">Arquitectura preparada para notificaciones, IA y politicas del hogar.</p>
      </div>
      <Card>
        <CardHeader>
          <h2 className="font-bold">Servicios preparados</h2>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {["FinancialAIAdvisorService", "ReportService", "ImportService", "AuthService"].map((item) => (
            <div key={item} className="rounded-md bg-muted p-3 text-sm font-semibold">
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
