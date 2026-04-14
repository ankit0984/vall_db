"use client";

import { ChevronLeftIcon, MailIcon, ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "../verify_otp/logo";
import { ForgotPasswordApi } from "@/server/server_api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await ForgotPasswordApi({
      email,
      redirectTo: `${window.location.origin}/auth/reset_password`,
    });

    setIsLoading(false);

    if (!result.success) {
      toast.error(result.message || "Failed to send reset email.");
      return;
    }

    setIsSubmitted(true);
  };

  return (
    <div className="relative flex h-auto min-h-screen items-center justify-center overflow-x-hidden px-4 py-10 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Card className="z-1 w-full max-w-md border-0 shadow-2xl backdrop-blur-sm bg-white/95 dark:bg-slate-900/95">
        <CardHeader className="gap-6 pb-8">
          <div className="flex items-center justify-center mb-6">
            <Logo className="relative text-6xl text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-center space-y-3">
            <CardTitle className="text-3xl font-bold tracking-tight">
              Reset Your Password
            </CardTitle>
            <CardDescription className="text-base max-w-sm mx-auto">
              Enter your email address and we&apos;ll send you a secure link to reset your password.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {isSubmitted ? (
            <div className="text-center space-y-4 py-8">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <ShieldCheckIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">Check Your Email</h3>
                <p className="text-muted-foreground">
                  We&apos;ve sent password reset instructions to your email address.
                </p>
                <p className="text-sm text-muted-foreground">
                  If you don&apos;t receive the email within a few minutes, check your spam folder.
                </p>
              </div>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email address</Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>
              <Button className="w-full h-12" type="submit" disabled={isLoading}>
                <MailIcon className="mr-2 h-4 w-4" />
                {isLoading ? "Sending Reset Link..." : "Send Reset Link"}
              </Button>
            </form>
          )}

          <div className="pt-4 border-t">
            <a
              href="/auth/login"
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ChevronLeftIcon className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              Back to login
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;
