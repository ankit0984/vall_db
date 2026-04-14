import { VerifyEmailForm } from "@/components/auth_component/verify_email/verify-email-form";

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <VerifyEmailForm />
    </div>
  );
}
