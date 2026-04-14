"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { VerifyTwoFactorApi } from "@/server/server_api";

export default function Verify2FA() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useBackup, setUseBackup] = useState(false);

  async function handleVerify(e) {
    e.preventDefault();
    setIsLoading(true);

    const result = await VerifyTwoFactorApi({
      code,
      useBackupCode: useBackup,
    });

    setIsLoading(false);

    if (!result.success) {
      toast.error(result.message || "Invalid code. Please try again.");
      return;
    }

    router.push("/");
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Two-Factor Authentication</CardTitle>
          <CardDescription>
            {useBackup
              ? "Enter one of your backup codes to sign in."
              : "Enter the 6-digit code from your authenticator app."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleVerify}>
            <div className="space-y-2">
              <Label htmlFor="2fa-code">
                {useBackup ? "Backup code" : "Authenticator code"}
              </Label>
              <Input
                id="2fa-code"
                type="text"
                inputMode={useBackup ? "text" : "numeric"}
                value={code}
                onChange={(e) =>
                  setCode(
                    useBackup
                      ? e.target.value
                      : e.target.value.replace(/\D/g, "").slice(0, 6),
                  )
                }
                placeholder={useBackup ? "xxxxxxxx" : "000000"}
                className={
                  useBackup ? "" : "tracking-[0.5em] text-center text-lg"
                }
                autoComplete="one-time-code"
                autoFocus
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Verifying..." : "Verify & Sign In"}
            </Button>
            <button
              type="button"
              className="w-full text-sm text-muted-foreground hover:text-primary transition-colors"
              onClick={() => {
                setUseBackup((v) => !v);
                setCode("");
              }}
            >
              {useBackup
                ? "Use authenticator app instead"
                : "Use a backup code instead"}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
