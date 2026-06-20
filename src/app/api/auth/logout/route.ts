import { clearSessionCookie } from "@/lib/session";
import { json } from "@/lib/api-utils";

export async function POST() {
  await clearSessionCookie();
  return json({ ok: true });
}
