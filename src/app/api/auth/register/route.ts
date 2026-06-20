import { AuthService } from "@/lib/auth-service";
import { handleError, json } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const user = await AuthService.register(await request.json());
    return json({ user });
  } catch (error) {
    return handleError(error);
  }
}
