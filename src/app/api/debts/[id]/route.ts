import { prisma } from "@/lib/prisma";
import { handleError, json, requireUser } from "@/lib/api-utils";
import { debtSchema } from "@/lib/validators";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const data = debtSchema.partial().parse(await request.json());
    const item = await prisma.debt.update({ where: { id, householdId: user.householdId }, data });
    return json({ item });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    await prisma.debt.delete({ where: { id, householdId: user.householdId } });
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
