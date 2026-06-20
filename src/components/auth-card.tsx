"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type AuthMode = "login" | "register" | "forgot" | "reset";

export function AuthCard({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const search = useSearchParams();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const titles = {
    login: "Entrar a FinanSmart",
    register: "Crear hogar financiero",
    forgot: "Restablecer contrasena",
    reset: "Crear nueva contrasena"
  };

  async function submit(formData: FormData) {
    setLoading(true);
    setMessage("");
    const body = Object.fromEntries(formData.entries());
    const endpoint =
      mode === "login"
        ? "/api/auth/login"
        : mode === "register"
          ? "/api/auth/register"
          : mode === "forgot"
            ? "/api/auth/forgot-password"
            : "/api/auth/reset-password";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setMessage(data.error ?? "No se pudo completar la accion.");
      return;
    }
    if (mode === "forgot") {
      setMessage(data.resetToken ? `Token demo: ${data.resetToken}` : "Revisa tu correo para continuar.");
      return;
    }
    if (mode === "reset") {
      router.push("/login");
      return;
    }
    router.push(search.get("next") ?? "/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="text-3xl font-bold text-primary">FinanSmart</div>
          <p className="mt-2 text-sm text-foreground/65">Orden financiero claro para tu hogar.</p>
        </div>
        <Card>
          <CardHeader>
            <h1 className="text-xl font-bold">{titles[mode]}</h1>
          </CardHeader>
          <CardContent>
            <form action={submit} className="space-y-4">
              {mode === "register" && (
                <>
                  <label className="block text-sm font-medium">
                    Nombre
                    <Input name="name" required className="mt-1" />
                  </label>
                  <label className="block text-sm font-medium">
                    Nombre del hogar
                    <Input name="householdName" defaultValue="Familia" required className="mt-1" />
                  </label>
                </>
              )}
              {mode === "reset" && (
                <label className="block text-sm font-medium">
                  Token
                  <Input name="token" required className="mt-1" defaultValue={search.get("token") ?? ""} />
                </label>
              )}
              {mode !== "reset" && (
                <label className="block text-sm font-medium">
                  Correo
                  <Input name="email" type="email" required className="mt-1" />
                </label>
              )}
              {mode !== "forgot" && (
                <label className="block text-sm font-medium">
                  Contrasena
                  <Input name="password" type="password" required minLength={mode === "login" ? 6 : 8} className="mt-1" />
                </label>
              )}
              {message && <div className="rounded-md bg-muted p-3 text-sm">{message}</div>}
              <Button className="w-full" disabled={loading}>
                {loading ? "Procesando..." : "Continuar"}
              </Button>
            </form>
            <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm text-primary">
              {mode !== "login" && <Link href="/login">Ya tengo cuenta</Link>}
              {mode !== "register" && <Link href="/register">Crear cuenta</Link>}
              {mode === "login" && <Link href="/forgot-password">Olvide mi contrasena</Link>}
              {mode === "forgot" && <Link href="/reset-password">Tengo un token</Link>}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
