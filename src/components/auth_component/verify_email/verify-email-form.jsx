"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const OTP_LENGTH = 8;

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();

  const initialEmail = searchParams.get("email") ?? "";
  const [email, setEmail] = React.useState(initialEmail);
  const [otp, setOtp] = React.useState("");
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);

  React.useEffect(() => {
    if (!isPending && session?.user?.emailVerified) {
      router.replace("/");
    }
  }, [isPending, session?.user?.emailVerified, router]);

  const handleOtpChange = (e) => {
    const normalized = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    setOtp(normalized.slice(0, OTP_LENGTH));
  };

  const verifyOtp = async (e) => {
    e.preventDefault();

    if (otp.length !== OTP_LENGTH) {
      toast.error(`OTP must be ${OTP_LENGTH} characters.`);
      return;
    }

    setIsVerifying(true);
    const { error } = await authClient.emailOtp.verifyEmail({ email, otp });
    setIsVerifying(false);

    if (error) {
      toast.error(error.message || "Invalid or expired OTP. Please try again.");
      return;
    }

    toast.success("Email verified! Redirecting to login...");
    router.push("/auth/login");
  };

  const resendOtp = async () => {
    if (!email) {
      toast.error("Enter your email to resend OTP.");
      return;
    }

    setIsResending(true);
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    });
    setIsResending(false);

    if (error) {
      toast.error(error.message || "Could not resend OTP.");
      return;
    }

    toast.success("A new OTP has been sent to your email.");
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          Enter the {OTP_LENGTH}-character code sent to your email.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={verifyOtp}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="verify-email">
              Email
            </label>
            <Input
              id="verify-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="verify-otp">
              OTP code
            </label>
            <Input
              id="verify-otp"
              type="text"
              value={otp}
              onChange={handleOtpChange}
              placeholder="A1B2C3D4"
              autoComplete="one-time-code"
              className="tracking-[0.25em] uppercase"
              required
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isVerifying} className="flex-1">
              {isVerifying ? "Verifying..." : "Verify Email"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={resendOtp}
              disabled={isResending}
            >
              {isResending ? "Sending..." : "Resend OTP"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Back to <Link href="/auth/login" className="underline">login</Link>.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
