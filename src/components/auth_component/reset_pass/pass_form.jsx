"use client";

import { AlertCircleIcon, Loader2, MailIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PRIVACY_ROUTE, TERMS_ROUTE } from "@/lib/routes";

const ForgotPasswordForm = ({ isLoading, onSubmit }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isFocused, setIsFocused] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!email) {
      setError("Email address is required");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setError("");
    onSubmit();
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError(""); // Clear error when user starts typing
  };

  const handleFocus = (fieldName) => {
    setIsFocused(fieldName);
  };

  const handleBlur = () => {
    setIsFocused("");
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {/* Email */}
      <div className="space-y-2">
        <Label
          className="leading-6 text-sm font-medium text-slate-700 dark:text-slate-300"
          htmlFor="userEmail"
        >
          Email address
          <span className="text-red-500 ml-1">*</span>
        </Label>
        <div className="relative">
          <MailIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <Input
            type="email"
            id="userEmail"
            placeholder="Enter your email address"
            value={email}
            onChange={handleEmailChange}
            onFocus={() => handleFocus("email")}
            onBlur={handleBlur}
            className={`pl-10 h-12 transition-all duration-200 ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : isFocused === "email"
                  ? "border-blue-500 focus:border-blue-500 focus:ring-blue-500/20"
                  : "border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
            }`}
            disabled={isLoading}
            aria-describedby={error ? "email-error" : undefined}
            aria-invalid={error ? "true" : "false"}
          />
        </div>
        {error && (
          <div
            id="email-error"
            className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            <AlertCircleIcon className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <Button
        className="w-full h-12 text-base font-medium transition-all duration-200"
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending Reset Link...
          </>
        ) : (
          <>
            <MailIcon className="mr-2 h-4 w-4" />
            Send Reset Link
          </>
        )}
      </Button>

      <div className="text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          By continuing, you agree to our{" "}
          <Link
            href={TERMS_ROUTE}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href={PRIVACY_ROUTE}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Privacy Policy
          </Link>
        </p>
      </div>
    </form>
  );
};

export default ForgotPasswordForm;
