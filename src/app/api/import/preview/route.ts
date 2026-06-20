import { handleError, json, requireUser } from "@/lib/api-utils";
import { ImportService } from "@/lib/import-service";

export async function POST(request: Request) {
  try {
    await requireUser();
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) throw new Error("Debes subir un archivo.");
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!["xlsx", "csv"].includes(extension ?? "")) throw new Error("Solo se aceptan archivos .xlsx o .csv.");
    const maxMb = Number(process.env.UPLOAD_MAX_MB ?? 5);
    if (file.size > maxMb * 1024 * 1024) throw new Error(`El archivo supera ${maxMb}MB.`);
    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await ImportService.previewImport(file.name, buffer);
    return json({ summary: ImportService.generateImportSummary(parsed) });
  } catch (error) {
    return handleError(error);
  }
}
