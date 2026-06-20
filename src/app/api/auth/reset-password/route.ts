import { AuthService } from "@/lib/auth-service";
import { handleError, json } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();
    await AuthService.resetPassword(token, password);
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
