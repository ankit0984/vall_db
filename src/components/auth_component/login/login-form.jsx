"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaGitlab } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { SiGithub } from "react-icons/si";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { PRIVACY_ROUTE, TERMS_ROUTE } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { SendOtpApi, SignInApi } from "@/server/server_api";

export function LoginForm({ className, ...props }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const result = await SignInApi({ email, password });
    setLoading(false);

    if (!result.success) {
      if (result.emailVerified === false) {
        await SendOtpApi({ email });
        toast.warning("Email not verified. Check your inbox for the OTP.");
        router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
      } else if (result.twoFactorRedirect) {
        // 2FA already enabled — better-auth requires TOTP before session is granted
        router.push("/auth/2fa-verify");
      } else {
        toast.error(result.message || "Login failed.");
      }
      return;
    }

    // First time: 2FA not yet set up — force setup before entering the app
    if (!result.twoFactorEnabled) {
      router.push("/auth/2fa-setup");
      return;
    }

    router.push("/");
  }

  async function handleSocial(provider) {
    await authClient.signIn.social({
      provider,
      callbackURL: "/",
      errorCallbackURL: "/auth/login",
    });
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-balance text-muted-foreground">
                  Login to your Vault Manager account
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Link
                    href="/auth/forget_password"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Field>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Or continue with
              </FieldSeparator>
              <Field className="grid grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocial("google")}
                >
                  <FcGoogle size={20} />
                  <span className="sr-only">Login with Google</span>
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocial("github")}
                >
                  <SiGithub size={20} />
                  <span className="sr-only">Login with Github</span>
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocial("gitlab")}
                >
                  <FaGitlab size={20} />
                  <span className="sr-only">Login with Gitlab</span>
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Don&apos;t have an account?{" "}
                <Link href="/auth/register">Sign up</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img
              src="/placeholder.svg"
              alt="Vault Manager artwork"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our{" "}
        <Link href={TERMS_ROUTE}>Terms of Service</Link> and{" "}
        <Link href={PRIVACY_ROUTE}>Privacy Policy</Link>.
      </FieldDescription>
    </div>
  );
}
