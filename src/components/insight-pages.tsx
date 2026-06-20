"use client";

import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, Save, Upload, UserPlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { formatCurrency, formatDate } from "@/lib/utils";

export function SimpleListPage({ title, description, endpoint, mode }: { title: string; description: string; endpoint: string; mode: "recommendations" | "alerts" }) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  useEffect(() => {
    fetch(endpoint)
      .then((response) => response.json())
      .then((data) => setItems(data.items ?? []));
  }, [endpoint]);

  return (
    <div className="space-y-5 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-foreground/65">{description}</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {(items.length ? items : [{ title: "Sin datos suficientes", description: "Registra ingresos, gastos, deudas y presupuestos para generar analisis." }]).map((item, index) => (
          <Card key={String(item.id ?? index)}>
            <CardContent>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{String(item.title ?? "Alerta")}</h2>
                  <p className="mt-2 text-sm text-foreground/70">{String(item.description ?? "")}</p>
                </div>
                <span className="rounded-md bg-muted px-2 py-1 text-xs">{String(item.level ?? item.impactLevel ?? mode)}</span>
              </div>
              {item.estimatedSaving ? <p className="mt-3 text-sm text-success">Ahorro estimado: {formatCurrency(Number(item.estimatedSaving))}</p> : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ActionPlansPageClient() {
  const [data, setData] = useState<{ generated?: { title: string; objective: string; actions: { description: string; priority: string; estimatedSaving?: number }[] }; saved?: Record<string, unknown>[] }>({});

  async function load() {
    const response = await fetch("/api/action-plans");
    setData(await response.json());
  }

  async function savePlan() {
    await fetch("/api/action-plans", { method: "POST" });
    await load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5 p-4 lg:p-8">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold">Planes de accion</h1>
          <p className="mt-1 text-sm text-foreground/65">Acciones concretas para estabilizar flujo, reducir gastos y ordenar deudas.</p>
        </div>
        <Button onClick={savePlan}>
          <Save className="h-4 w-4" />
          Guardar plan sugerido
        </Button>
      </div>
      <Card>
        <CardHeader>
          <h2 className="font-bold">{data.generated?.title ?? "Plan sugerido"}</h2>
          <p className="text-sm text-foreground/65">{data.generated?.objective}</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {(data.generated?.actions ?? []).map((action, index) => (
            <div key={index} className="rounded-md bg-muted p-3 text-sm">
              <div className="font-semibold">{action.description}</div>
              <div className="mt-1 text-xs text-foreground/60">Prioridad: {action.priority}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ReportsPageClient() {
  return (
    <div className="space-y-5 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">Reportes descargables</h1>
        <p className="mt-1 text-sm text-foreground/65">Descarga resumen financiero del hogar en PDF, Excel o CSV.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { format: "pdf", label: "PDF profesional" },
          { format: "xlsx", label: "Excel con hojas" },
          { format: "csv", label: "CSV resumen" }
        ].map((item) => (
          <Card key={item.format}>
            <CardContent>
              <FileSpreadsheet className="mb-3 h-8 w-8 text-primary" />
              <h2 className="font-bold">{item.label}</h2>
              <p className="my-3 text-sm text-foreground/65">Incluye indicadores, alertas, recomendaciones y plan de accion.</p>
              <Button asChild className="w-full">
                <a href={`/api/reports?format=${item.format}`}>
                  <Download className="h-4 w-4" />
                  Descargar
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ImportPageClient() {
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  async function submit(formData: FormData) {
    setError("");
    const response = await fetch("/api/import/preview", { method: "POST", body: formData });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "No se pudo leer el archivo.");
      return;
    }
    setSummary(data.summary);
  }

  return (
    <div className="space-y-5 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">Importar Excel o CSV</h1>
        <p className="mt-1 text-sm text-foreground/65">Sube datos tabulares, revisa vista previa y descarga la plantilla oficial.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Card>
          <CardHeader>
            <h2 className="font-bold">Archivo financiero</h2>
          </CardHeader>
          <CardContent>
            <form action={submit} className="space-y-4">
              <Input name="file" type="file" accept=".xlsx,.csv" required />
              {error && <div className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</div>}
              <Button className="w-full">
                <Upload className="h-4 w-4" />
                Vista previa
              </Button>
              <Button asChild variant="secondary" className="w-full">
                <a href="/api/import/template">Descargar plantilla</a>
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-bold">Resumen de importacion</h2>
          </CardHeader>
          <CardContent>
            {summary ? (
              <div className="space-y-3 text-sm">
                {["totalRows", "validRows", "errorRows", "duplicatedRows"].map((key) => (
                  <div key={key} className="flex justify-between rounded-md bg-muted p-3">
                    <span>{key}</span>
                    <strong>{String(summary[key] ?? 0)}</strong>
                  </div>
                ))}
                <pre className="max-h-72 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(summary.previewRows, null, 2)}</pre>
              </div>
            ) : (
              <p className="text-sm text-foreground/65">La vista previa aparecera aqui antes de guardar datos.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function UsersPageClient() {
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/users");
    const data = await response.json();
    setUsers(data.items ?? []);
  }

  async function submit(formData: FormData) {
    setError("");
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData.entries()))
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "No se pudo crear.");
      return;
    }
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    await load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="grid gap-5 p-4 lg:grid-cols-[360px_1fr] lg:p-8">
      <section>
        <h1 className="mb-1 text-2xl font-bold">Usuarios del hogar</h1>
        <p className="mb-4 text-sm text-foreground/65">El admin puede crear miembros para separar ingresos y gastos.</p>
        <Card>
          <CardContent>
            <form action={submit} className="space-y-3">
              <Input name="name" placeholder="Nombre" required />
              <Input name="email" type="email" placeholder="Correo" required />
              <Input name="password" type="password" placeholder="Contrasena" minLength={8} required />
              <Select name="role" defaultValue="USER">
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </Select>
              {error && <div className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</div>}
              <Button className="w-full">
                <UserPlus className="h-4 w-4" />
                Crear usuario
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
      <Card>
        <CardHeader>
          <h2 className="font-bold">Miembros</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {users.map((user) => (
            <div key={String(user.id)} className="flex items-center justify-between rounded-md bg-muted p-3">
              <div>
                <div className="font-semibold">{String(user.name)}</div>
                <div className="text-xs text-foreground/60">{String(user.email)} - {String(user.role)} - {formatDate(String(user.createdAt))}</div>
              </div>
              <Button variant="ghost" onClick={() => remove(String(user.id))}>
                <Trash2 className="h-4 w-4 text-danger" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
