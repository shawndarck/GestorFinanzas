import { AuthCard } from "@/components/auth-card";
import { Suspense } from "react";

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <AuthCard mode="reset" />
    </Suspense>
  );
}
