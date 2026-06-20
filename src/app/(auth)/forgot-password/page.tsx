import { AuthCard } from "@/components/auth-card";
import { Suspense } from "react";

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <AuthCard mode="forgot" />
    </Suspense>
  );
}
