import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (user.role !== "ADMIN") throw new Error("No tienes permiso para eliminar usuarios.");
    const { id } = await params;
    if (id === user.id) throw new Error("No puedes eliminar tu propio usuario.");
    await prisma.user.delete({ where: { id, householdId: user.householdId } });
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
