"use server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth.js";

const getRequestHeaders = async () => await headers();

export const SignUpApi = async ({
  username,
  name,
  email,
  password,
  image,
  callbackURL,
}) => {
  try {
    await auth.api.signUpEmail({
      headers: await getRequestHeaders(),
      body: { username, name, email, password, image, callbackURL },
    });
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message || "Sign up failed." };
  }
};

export const SignInApi = async ({ email, password }) => {
  try {
    const result = await auth.api.signInEmail({
      headers: await getRequestHeaders(),
      body: { email, password },
    });

    // better-auth signals 2FA is required via twoFactorRedirect
    if (result?.twoFactorRedirect) {
      return { success: false, twoFactorRedirect: true };
    }

    const user = result?.user;

    if (!user?.emailVerified) {
      return {
        success: false,
        emailVerified: false,
        message: "Email not verified.",
      };
    }

    return {
      success: true,
      twoFactorEnabled: user.twoFactorEnabled ?? false,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Invalid email or password.",
    };
  }
};

export const ForgotPasswordApi = async ({ email, redirectTo }) => {
  try {
    await auth.api.requestPasswordReset({
      headers: await getRequestHeaders(),
      body: { email, redirectTo },
    });
    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Failed to send reset email.",
    };
  }
};

export const SendOtpApi = async ({ email }) => {
  try {
    await auth.api.sendVerificationOTP({
      headers: await getRequestHeaders(),
      body: { email, type: "email-verification" },
    });
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message || "Failed to send OTP." };
  }
};

export const SetupTwoFactorApi = async ({ password }) => {
  try {
    const data = await auth.api.enableTwoFactor({
      headers: await getRequestHeaders(),
      body: { password },
    });

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Failed to start two-factor setup.",
    };
  }
};

export const VerifyTwoFactorApi = async ({
  code,
  trustDevice = false,
  useBackupCode = false,
}) => {
  try {
    const data = useBackupCode
      ? await auth.api.verifyBackupCode({
          headers: await getRequestHeaders(),
          body: { code, trustDevice },
        })
      : await auth.api.verifyTOTP({
          headers: await getRequestHeaders(),
          body: { code, trustDevice },
        });

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Invalid two-factor code.",
    };
  }
};
