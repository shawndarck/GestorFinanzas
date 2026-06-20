"use client";

import { useEffect, useMemo, useState } from "react";
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { formatCurrency, formatDate } from "@/lib/utils";

type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "textarea" | "checkbox";
  options?: { value: string; label: string }[];
  required?: boolean;
  defaultValue?: string | number | boolean;
};

type FinancePageProps = {
  title: string;
  description: string;
  endpoint: string;
  fields: Field[];
  columns: string[];
};

type Row = Record<string, unknown> & { id: string; user?: { name?: string } };

export function FinancePage({ title, description, endpoint, fields, columns }: FinancePageProps) {
  const [items, setItems] = useState<Row[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const tableColumns = useMemo(() => {
    const helper = createColumnHelper<Row>();
    return [
      ...columns.map((key) =>
        helper.accessor((row) => row[key], {
          id: key,
          header: key,
          cell: (info) => renderValue(info.getValue(), key)
        })
      ),
      helper.display({
        id: "actions",
        header: "",
        cell: (info) => (
          <Button variant="ghost" onClick={() => remove(info.row.original.id)} aria-label="Eliminar">
            <Trash2 className="h-4 w-4 text-danger" />
          </Button>
        )
      })
    ];
  }, [columns]);

  const table = useReactTable({ data: items, columns: tableColumns, getCoreRowModel: getCoreRowModel() });

  async function load() {
    setLoading(true);
    const [listResponse, metaResponse] = await Promise.all([fetch(endpoint), fetch("/api/meta")]);
    const list = await listResponse.json();
    const meta = await metaResponse.json();
    setItems(list.items ?? []);
    setUsers(meta.users ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [endpoint]);

  async function submit(formData: FormData) {
    setError("");
    const body = Object.fromEntries(formData.entries());
    for (const field of fields) {
      if (field.type === "checkbox") body[field.name] = formData.get(field.name) === "on" ? "true" : "false";
    }
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "No se pudo guardar.");
      return;
    }
    await load();
  }

  async function remove(id: string) {
    await fetch(`${endpoint}/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="grid gap-5 p-4 lg:grid-cols-[360px_1fr] lg:p-8">
      <section>
        <div className="mb-4">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-foreground/65">{description}</p>
        </div>
        <Card>
          <CardHeader>
            <h2 className="font-bold">Nuevo registro</h2>
          </CardHeader>
          <CardContent>
            <form action={submit} className="space-y-3">
              {fields.map((field) => (
                <FieldControl key={field.name} field={field} users={users} />
              ))}
              {error && <div className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</div>}
              <Button className="w-full">
                <Plus className="h-4 w-4" />
                Guardar
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">Registros</h2>
              <p className="text-sm text-foreground/60">{items.length} elementos</p>
            </div>
            <Button variant="secondary" onClick={load} disabled={loading}>
              <RefreshCw className="h-4 w-4" />
              Actualizar
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  {table.getHeaderGroups().map((group) => (
                    <tr key={group.id} className="border-b border-border text-left">
                      {group.headers.map((header) => (
                        <th key={header.id} className="p-3 font-semibold">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="border-b border-border/70">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="p-3 align-top">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function FieldControl({ field, users }: { field: Field; users: { id: string; name: string }[] }) {
  if (field.name === "userId") {
    return (
      <label className="block text-sm font-medium">
        {field.label}
        <Select name="userId" className="mt-1">
          <option value="">Usuario actual</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
      </label>
    );
  }

  if (field.type === "select") {
    return (
      <label className="block text-sm font-medium">
        {field.label}
        <Select name={field.name} required={field.required} defaultValue={String(field.defaultValue ?? "")} className="mt-1">
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label className="block text-sm font-medium">
        {field.label}
        <Textarea name={field.name} className="mt-1" />
      </label>
    );
  }

  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm font-medium">
        <input name={field.name} type="checkbox" defaultChecked={Boolean(field.defaultValue)} />
        {field.label}
      </label>
    );
  }

  return (
    <label className="block text-sm font-medium">
      {field.label}
      <Input name={field.name} type={field.type ?? "text"} required={field.required} defaultValue={String(field.defaultValue ?? "")} className="mt-1" />
    </label>
  );
}

function renderValue(value: unknown, key: string) {
  if (value && typeof value === "object" && "name" in value) return String((value as { name: string }).name);
  if (typeof value === "number" && (key.toLowerCase().includes("amount") || key.toLowerCase().includes("limit") || key.toLowerCase().includes("payment"))) return formatCurrency(value);
  if (typeof value === "string" && key.toLowerCase().includes("date")) return formatDate(value);
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
}
