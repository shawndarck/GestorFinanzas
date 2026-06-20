import { AuthService } from "@/lib/auth-service";
import { handleError, json } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const token = await AuthService.forgotPassword(email);
    return json({
      ok: true,
      resetToken: process.env.NODE_ENV === "production" ? undefined : token
    });
  } catch (error) {
    return handleError(error);
  }
}
