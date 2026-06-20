import Papa from "papaparse";
import ExcelJS from "exceljs";
import { z } from "zod";

const rowSchema = z.record(z.string(), z.unknown());

export type ParsedImport = {
  rows: Record<string, unknown>[];
  columns: string[];
  errors: { rowNumber: number; field: string; message: string; rawData: unknown }[];
};

export type ImportMapping = {
  kind: "income" | "expense" | "debt" | "budget";
  fields: Record<string, string>;
};

const aliases: Record<string, string[]> = {
  date: ["fecha", "date", "incomeDate", "expenseDate", "fecha limite"],
  name: ["nombre", "descripcion", "description", "name"],
  amount: ["monto", "valor", "amount", "total"],
  category: ["categoria", "category"],
  subcategory: ["subcategoria", "subcategory"],
  type: ["tipo", "type", "tipo de gasto", "tipo de deuda"],
  user: ["usuario", "user"],
  paymentMethod: ["metodo de pago", "payment method", "medio de pago"],
  status: ["estado", "status"],
  entity: ["entidad", "entity"],
  balance: ["saldo", "saldo pendiente", "pendingAmount"],
  monthlyPayment: ["cuota", "cuota mensual", "monthlyPayment"],
  frequency: ["frecuencia", "frequency"],
  priority: ["prioridad", "priority"],
  notes: ["notas", "notes"]
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export class ImportService {
  static parseCsv(buffer: Buffer): ParsedImport {
    const text = buffer.toString("utf8");
    const parsed = Papa.parse<Record<string, unknown>>(text, { header: true, skipEmptyLines: true });
    const rows = parsed.data.map((row) => rowSchema.parse(row));
    return {
      rows,
      columns: Object.keys(rows[0] ?? {}),
      errors: parsed.errors.map((error) => ({ rowNumber: error.row ?? 0, field: "csv", message: error.message, rawData: error }))
    };
  }

  static async parseExcel(buffer: Buffer): Promise<ParsedImport> {
    const workbook = new ExcelJS.Workbook();
    const data = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
    await workbook.xlsx.load(data);
    const rows: Record<string, unknown>[] = [];
    workbook.worksheets.forEach((sheet) => {
      const headers: string[] = [];
      sheet.getRow(1).eachCell((cell, columnNumber) => {
        headers[columnNumber] = String(cell.value ?? `Columna ${columnNumber}`);
      });
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const item: Record<string, unknown> = {};
        row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
          item[headers[columnNumber] ?? `Columna ${columnNumber}`] = cell.value instanceof Date ? cell.value.toISOString() : cell.text;
        });
        if (Object.values(item).some((value) => value !== "")) rows.push(item);
      });
    });
    return { rows, columns: Object.keys(rows[0] ?? {}), errors: [] };
  }

  static async previewImport(fileName: string, buffer: Buffer) {
    const extension = fileName.split(".").pop()?.toLowerCase();
    if (extension === "csv") return this.parseCsv(buffer);
    if (extension === "xlsx") return this.parseExcel(buffer);
    throw new Error("Formato no soportado. Usa .xlsx o .csv.");
  }

  static mapColumns(columns: string[]) {
    const normalizedColumns = columns.map((column) => ({ original: column, normalized: normalize(column) }));
    return Object.fromEntries(
      Object.entries(aliases).map(([target, options]) => {
        const match = normalizedColumns.find((column) => options.map(normalize).includes(column.normalized));
        return [target, match?.original ?? ""];
      })
    );
  }

  static validateRows(rows: Record<string, unknown>[]) {
    const errors: ParsedImport["errors"] = [];
    rows.forEach((row, index) => {
      const hasAmount = Object.keys(row).some((key) => normalize(key).includes("monto") || normalize(key).includes("valor") || normalize(key).includes("amount"));
      if (!hasAmount) errors.push({ rowNumber: index + 2, field: "amount", message: "No se detecto una columna de monto.", rawData: row });
    });
    return errors;
  }

  static detectDuplicates(rows: Record<string, unknown>[]) {
    const seen = new Set<string>();
    let duplicates = 0;
    for (const row of rows) {
      const key = JSON.stringify(row).toLowerCase();
      if (seen.has(key)) duplicates += 1;
      seen.add(key);
    }
    return duplicates;
  }

  static generateImportSummary(parsed: ParsedImport) {
    const validationErrors = this.validateRows(parsed.rows);
    return {
      totalRows: parsed.rows.length,
      validRows: Math.max(0, parsed.rows.length - validationErrors.length),
      errorRows: validationErrors.length + parsed.errors.length,
      duplicatedRows: this.detectDuplicates(parsed.rows),
      columns: parsed.columns,
      autoMapping: this.mapColumns(parsed.columns),
      previewRows: parsed.rows.slice(0, 10),
      errors: [...parsed.errors, ...validationErrors].slice(0, 20)
    };
  }
}
