"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, Gauge, Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

type Analysis = {
  monthlyIncome: number;
  monthlyExpenses: number;
  cashFlow: number;
  debtRatio: number;
  committedIncomePercent: number;
  riskLevel: string;
  crisisMode: boolean;
  smallLeaksTotal: number;
  categoryTotals: { category: string; total: number }[];
  financialScore: { value: number; label: string; explanation: string; factors: string[]; improvements: string[] };
  alerts: { title: string; description: string; level: string }[];
  recommendations: { title: string; description: string; estimatedSaving?: number }[];
  actionPlan: { title: string; objective: string; actions: { description: string; priority: string; estimatedSaving?: number }[] };
};

const colors = ["#1d4f86", "#2f9e7e", "#f2a900", "#d64545", "#687385", "#4d7ebd"];

export function Dashboard() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  useEffect(() => {
    fetch("/api/analysis")
      .then((response) => response.json())
      .then((data) => setAnalysis(data.analysis));
  }, []);

  if (!analysis) {
    return <div className="p-4 lg:p-8">Cargando analisis financiero...</div>;
  }

  const trend = [
    { name: "Ingresos", value: analysis.monthlyIncome },
    { name: "Gastos", value: analysis.monthlyExpenses },
    { name: "Flujo", value: analysis.cashFlow }
  ];

  return (
    <div className="space-y-6 p-4 lg:p-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">Dashboard financiero</h1>
          <p className="mt-1 text-sm text-foreground/65">Una lectura clara de ingresos, gastos, deudas y acciones urgentes.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button asChild className="w-full sm:w-auto">
            <Link href="/expenses">
              <Plus className="h-4 w-4" />
              Gasto
            </Link>
          </Button>
          <Button asChild variant="secondary" className="w-full sm:w-auto">
            <Link href="/incomes">
              <Plus className="h-4 w-4" />
              Ingreso
            </Link>
          </Button>
        </div>
      </div>

      {analysis.crisisMode && (
        <section className="rounded-lg border border-danger bg-danger/10 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-1 h-5 w-5 text-danger" />
            <div>
              <h2 className="font-bold text-danger">Modo Crisis Financiera activo</h2>
              <p className="mt-1 text-sm">Tu situacion exige acciones concretas: congelar gastos no esenciales, evitar nuevas deudas y priorizar vivienda, comida, salud, servicios y transporte.</p>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Metric title="Ingresos" value={formatCurrency(analysis.monthlyIncome)} icon={<ArrowUpCircle className="h-5 w-5 text-success" />} />
        <Metric title="Gastos" value={formatCurrency(analysis.monthlyExpenses)} icon={<ArrowDownCircle className="h-5 w-5 text-danger" />} />
        <Metric title="Flujo de caja" value={formatCurrency(analysis.cashFlow)} icon={<Gauge className="h-5 w-5 text-primary" />} />
        <Metric title="Score" value={`${analysis.financialScore.value}/100`} helper={analysis.financialScore.label} icon={<AlertTriangle className="h-5 w-5 text-warning" />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <h2 className="font-bold">Ingresos vs gastos</h2>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `${Number(value) / 1000000}M`} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {trend.map((entry, index) => (
                    <Cell key={entry.name} fill={index === 0 ? "#2f9e7e" : index === 1 ? "#d64545" : "#1d4f86"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-bold">Gastos por categoria</h2>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analysis.categoryTotals.slice(0, 6)} dataKey="total" nameKey="category" innerRadius={55} outerRadius={92}>
                  {analysis.categoryTotals.slice(0, 6).map((item, index) => (
                    <Cell key={item.category} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Alertas importantes" items={analysis.alerts.map((item) => `${item.title}: ${item.description}`)} />
        <Panel title="Recomendaciones inmediatas" items={analysis.recommendations.map((item) => `${item.title}: ${item.description}`)} />
        <Panel title={analysis.actionPlan.title} items={analysis.actionPlan.actions.map((item) => item.description)} />
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-bold">Score financiero</h2>
        </CardHeader>
        <CardContent>
          <div className="mb-3 h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${analysis.financialScore.value}%` }} />
          </div>
          <p className="text-sm">{analysis.financialScore.explanation}</p>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[{ name: "Actual", score: analysis.financialScore.value }, { name: "Meta", score: Math.min(100, analysis.financialScore.value + 20) }]}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Area dataKey="score" fill="#1d4f86" stroke="#1d4f86" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ title, value, helper, icon }: { title: string; value: string; helper?: string; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between">
        <div>
          <div className="text-sm text-foreground/60">{title}</div>
          <div className="mt-1 text-xl font-bold">{value}</div>
          {helper && <div className="mt-1 text-xs text-foreground/60">{helper}</div>}
        </div>
        {icon}
      </CardContent>
    </Card>
  );
}

function Panel({ title, items }: { title: string; items: string[] }) {
  return (
    <Card>
      <CardHeader>
        <h2 className="font-bold">{title}</h2>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {(items.length ? items : ["No hay datos suficientes todavia."]).slice(0, 5).map((item, index) => (
            <div key={index} className="rounded-md bg-muted p-3 text-sm">
              {item}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
