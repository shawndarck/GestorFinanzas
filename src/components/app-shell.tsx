"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CreditCard,
  DollarSign,
  FileDown,
  Gauge,
  Home,
  Import,
  ListChecks,
  LogOut,
  Moon,
  PiggyBank,
  Settings,
  Sun,
  User,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Inicio", icon: Home },
  { href: "/incomes", label: "Ingresos", icon: DollarSign },
  { href: "/expenses", label: "Gastos", icon: CreditCard },
  { href: "/debts", label: "Deudas", icon: AlertTriangle },
  { href: "/budgets", label: "Presupuestos", icon: PiggyBank },
  { href: "/recommendations", label: "Consejos", icon: Gauge },
  { href: "/action-plans", label: "Planes", icon: ListChecks },
  { href: "/alerts", label: "Alertas", icon: Bell },
  { href: "/reports", label: "Reportes", icon: FileDown },
  { href: "/import", label: "Importar", icon: Import },
  { href: "/users", label: "Usuarios", icon: Users },
  { href: "/settings", label: "Ajustes", icon: Settings },
  { href: "/profile", label: "Perfil", icon: User }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const enabled = saved ? saved === "dark" : prefers;
    setDark(enabled);
    document.documentElement.classList.toggle("dark", enabled);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const mobileNav = nav.slice(0, 5);

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-border bg-card lg:block">
        <div className="flex h-full flex-col">
          <div className="border-b border-border p-5">
            <div className="text-2xl font-bold text-primary">FinanSmart</div>
            <p className="mt-1 text-sm text-foreground/65">Control claro para momentos dificiles.</p>
          </div>
          <nav className="flex-1 overflow-y-auto p-3">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "mb-1 flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-muted",
                    active && "bg-primary text-white hover:bg-primary"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="space-y-2 border-t border-border p-3">
            <Button className="w-full" variant="secondary" onClick={toggleTheme}>
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {dark ? "Modo claro" : "Modo oscuro"}
            </Button>
            <Button className="w-full" variant="ghost" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Salir
            </Button>
          </div>
        </div>
      </aside>
      <main className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-bold text-primary">FinanSmart</div>
              <div className="text-xs text-foreground/60">Tu realidad financiera, clara.</div>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={toggleTheme} aria-label="Cambiar tema">
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" onClick={logout} aria-label="Cerrar sesion">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
        {children}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card lg:hidden">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-xs", active && "text-primary")}>
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
