import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import type { FinancialAnalysis } from "@/lib/financial-analysis-service";
import { formatCurrency } from "@/lib/utils";

type ReportData = {
  analysis: FinancialAnalysis;
  rows: {
    incomes: unknown[];
    expenses: unknown[];
    debts: unknown[];
    budgets: unknown[];
    alerts: unknown[];
    recommendations: unknown[];
  };
};

function objectRows(rows: unknown[]) {
  return rows.map((row) => JSON.parse(JSON.stringify(row))) as Record<string, unknown>[];
}

export class ReportService {
  static generateCsvReport(data: ReportData) {
    const summary = [
      ["Indicador", "Valor"],
      ["Ingresos mensuales", data.analysis.monthlyIncome],
      ["Gastos mensuales", data.analysis.monthlyExpenses],
      ["Flujo de caja", data.analysis.cashFlow],
      ["Score financiero", data.analysis.financialScore.value],
      ["Nivel de riesgo", data.analysis.riskLevel]
    ];
    const lines = summary.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","));
    return lines.join("\n");
  }

  static async generateExcelReport(data: ReportData) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "FinanSmart";
    workbook.created = new Date();

    const summary = workbook.addWorksheet("Resumen");
    summary.columns = [
      { header: "Indicador", key: "label", width: 28 },
      { header: "Valor", key: "value", width: 24 }
    ];
    summary.addRows([
      { label: "Ingresos mensuales", value: data.analysis.monthlyIncome },
      { label: "Gastos mensuales", value: data.analysis.monthlyExpenses },
      { label: "Flujo de caja", value: data.analysis.cashFlow },
      { label: "Score financiero", value: data.analysis.financialScore.value },
      { label: "Riesgo", value: data.analysis.riskLevel },
      { label: "Modo crisis", value: data.analysis.crisisMode ? "Activo" : "Inactivo" }
    ]);

    for (const [name, rows] of Object.entries(data.rows)) {
      const sheet = workbook.addWorksheet(name);
      const plainRows = objectRows(rows);
      const keys = Object.keys(plainRows[0] ?? { empty: "" });
      sheet.columns = keys.map((key) => ({ header: key, key, width: 22 }));
      sheet.addRows(plainRows);
    }

    return workbook.xlsx.writeBuffer();
  }

  static async generatePdfReport(data: ReportData) {
    const doc = new PDFDocument({ margin: 48, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk));

    doc.fontSize(24).text("FinanSmart", { continued: false });
    doc.moveDown(0.3);
    doc.fontSize(16).text("Reporte financiero mensual");
    doc.moveDown();
    doc.fontSize(11).text("Resumen ejecutivo");
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Ingresos: ${formatCurrency(data.analysis.monthlyIncome)}`);
    doc.text(`Gastos: ${formatCurrency(data.analysis.monthlyExpenses)}`);
    doc.text(`Flujo de caja: ${formatCurrency(data.analysis.cashFlow)}`);
    doc.text(`Score financiero: ${data.analysis.financialScore.value}/100 (${data.analysis.financialScore.label})`);
    doc.text(`Nivel de riesgo: ${data.analysis.riskLevel}`);
    doc.moveDown();
    doc.fontSize(12).text("Alertas principales");
    data.analysis.alerts.slice(0, 6).forEach((alert) => {
      doc.fontSize(10).text(`- ${alert.title}: ${alert.description}`);
    });
    doc.moveDown();
    doc.fontSize(12).text("Recomendaciones");
    data.analysis.recommendations.slice(0, 8).forEach((item) => {
      doc.fontSize(10).text(`- ${item.title}: ${item.description}`);
    });
    doc.moveDown();
    doc.fontSize(12).text("Plan de accion sugerido");
    data.analysis.actionPlan.actions.slice(0, 8).forEach((item) => {
      doc.fontSize(10).text(`- ${item.description}`);
    });
    doc.end();

    await new Promise<void>((resolve) => doc.on("end", resolve));
    return Buffer.concat(chunks);
  }
}
