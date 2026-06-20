import ExcelJS from "exceljs";

export async function GET() {
  const workbook = new ExcelJS.Workbook();
  const sheets = {
    Ingresos: ["Nombre", "Monto", "Frecuencia", "Fecha", "Usuario", "Estado", "Notas"],
    Gastos: ["Nombre", "Monto", "Categoria", "Subcategoria", "Fecha", "Usuario", "Metodo de pago", "Tipo de gasto", "Frecuencia", "Prioridad", "Notas"],
    Deudas: ["Nombre", "Entidad", "Monto total", "Saldo pendiente", "Cuota mensual", "Tasa de interes", "Fecha limite", "Dia de pago", "Tipo de deuda", "Urgencia", "Estado"],
    Presupuestos: ["Categoria", "Limite mensual", "Usuario", "Estado"]
  };

  for (const [name, columns] of Object.entries(sheets)) {
    const sheet = workbook.addWorksheet(name);
    sheet.columns = columns.map((header) => ({ header, key: header, width: 22 }));
    sheet.getRow(1).font = { bold: true };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": "attachment; filename=plantilla-finansmart.xlsx"
    }
  });
}
