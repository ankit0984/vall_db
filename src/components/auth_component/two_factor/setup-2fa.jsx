"use client";

import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { SetupTwoFactorApi, VerifyTwoFactorApi } from "@/server/server_api";

export default function Setup2FA() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [totpUri, setTotpUri] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [backupCodes, setBackupCodes] = useState([]);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState("setup"); // "setup" | "backup"
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if not logged in or already has 2FA enabled
  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/auth/login");
      return;
    }
    if (session.user.twoFactorEnabled) {
      router.replace("/");
      return;
    }
  }, [isPending, session, router]);

  async function handleGetQR(e) {
    e.preventDefault();
    if (!password) {
      toast.error("Enter your password to continue.");
      return;
    }

    setIsLoading(true);
    const result = await SetupTwoFactorApi({ password });
    setIsLoading(false);

    if (!result.success) {
      toast.error(result.message || "Failed to generate QR code.");
      return;
    }

    setTotpUri(result.data.totpURI);
    setBackupCodes(result.data.backupCodes ?? []);
    const qr = await QRCode.toDataURL(result.data.totpURI);
    setQrDataUrl(qr);
  }

  async function handleEnable(e) {
    e.preventDefault();
    if (code.length < 6) {
      toast.error("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setIsLoading(true);
    const result = await VerifyTwoFactorApi({ code });
    setIsLoading(false);

    if (!result.success) {
      toast.error(result.message || "Invalid code. Please try again.");
      return;
    }

    setStep("backup");
    toast.success("2FA enabled successfully!");
  }

  async function handleDone() {
    router.push("/");
  }

  if (isPending || !session) return null;

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">
            Set up Two-Factor Authentication
          </CardTitle>
          <CardDescription>
            {step === "setup"
              ? "Scan the QR code with your authenticator app (Google Authenticator, Authy, etc.) then enter the 6-digit code to confirm."
              : "Save these backup codes somewhere safe. Each code can only be used once."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === "setup" &&
            (!totpUri ? (
              <form className="space-y-4" onSubmit={handleGetQR}>
                <div className="space-y-2">
                  <Label htmlFor="2fa-password">Confirm your password</Label>
                  <Input
                    id="2fa-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your current password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Generating..." : "Generate QR Code"}
                </Button>
              </form>
            ) : (
              <form className="space-y-6" onSubmit={handleEnable}>
                <div className="flex flex-col items-center gap-4">
                  <img
                    src={qrDataUrl}
                    alt="2FA QR Code"
                    className="rounded-lg border w-48 h-48"
                  />
                  <p className="text-xs text-muted-foreground text-center break-all px-2">
                    Can&apos;t scan? Enter this key manually:
                    <br />
                    <span className="font-mono font-medium">
                      {totpUri.match(/secret=([^&]+)/)?.[1]}
                    </span>
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totp-code">Verification code</Label>
                  <Input
                    id="totp-code"
                    type="text"
                    inputMode="numeric"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="tracking-[0.5em] text-center text-lg"
                    autoComplete="one-time-code"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Verifying..." : "Enable 2FA"}
                </Button>
              </form>
            ))}

          {step === "backup" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-2">
                {backupCodes.map((c) => (
                  <code
                    key={c}
                    className="rounded bg-muted px-3 py-1.5 text-sm font-mono text-center"
                  >
                    {c}
                  </code>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                Store these codes in a password manager. If you lose access to
                your authenticator app, use one of these to sign in.
              </p>
              <Button className="w-full" onClick={handleDone}>
                I&apos;ve saved my backup codes — Continue
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
