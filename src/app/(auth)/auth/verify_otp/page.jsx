import { redirect } from "next/navigation";

export default function VerifyOtpPage({ searchParams }) {
  const email = searchParams?.email ?? "";
  redirect(`/auth/verify-email${email ? `?email=${encodeURIComponent(email)}` : ""}`);
}
