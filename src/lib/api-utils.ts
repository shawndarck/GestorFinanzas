import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";

export function json(data: unknown, init?: ResponseInit) {
  return NextResponse.json(serialize(data), init);
}

export function serialize(data: unknown) {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      if (typeof value === "bigint") return value.toString();
      if (value && typeof value === "object" && "toNumber" in value && typeof value.toNumber === "function") {
        return value.toNumber();
      }
      return value;
    })
  );
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("No autenticado.");
  return user;
}

export function handleError(error: unknown) {
  const message = error instanceof Error ? error.message : "Error inesperado.";
  const status = message === "No autenticado." ? 401 : message.includes("permiso") ? 403 : 400;
  return json({ error: message }, { status });
}
