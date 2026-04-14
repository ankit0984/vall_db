import { dash } from "@better-auth/infra";
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { generateRandomString } from "better-auth/crypto";
import { nextCookies } from "better-auth/next-js";
import {
  admin,
  haveIBeenPwned,
  jwt,
  lastLoginMethod,
  twoFactor,
  username,
} from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins/email-otp";
import { db } from "../db/index.js";
import { authSchema } from "../schema/auth-schema.js";
import { sendEmail } from "./email.js";

export const auth = betterAuth({
  appName: "Vault Manager",
  plugins: [
    username(),
    jwt(),
    dash({
      apiKey: process.env.BETTER_AUTH_API_KEY,
    }),
    passkey(),
    twoFactor({
      issuer: "Vault Manager",
      totpOptions: { period: 30, digits: 6 },
    }),
    admin(),
    lastLoginMethod(),
    emailOTP({
      otpLength: 8,
      overrideDefaultEmailVerification: true,
      generateOTP: () => generateRandomString(8, "A-Z", "0-9"),
      sendVerificationOTP: async ({ email, otp, type }) => {
        await sendEmail({
          to: email,
          subject: "Vault Manager verification code",
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2>Email Verification</h2>
              <p>Your verification code is:</p>
              <p style="font-size: 28px; font-weight: 700; letter-spacing: 4px;">${otp}</p>
              <p>This code expires in 5 minutes.</p>
              <p style="font-size: 12px; color: #666;">Request type: ${type}</p>
            </div>
          `,
        });
      },
    }),
    haveIBeenPwned({
      enabled: process.env.NODE_ENV === "production",
    }),
    nextCookies(),
  ],
  database: drizzleAdapter(db, {
    provider: "mysql",
    schema: authSchema,
  }),
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  experimental: {
    joins: true, // Enable database joins for better performance
  },
  advanced: {
    ipAddress: {
      // For Cloudflare
      ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"],

      // For Vercel
      // ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"],

      // For AWS/Generic
      // ipAddressHeaders: ["x-forwarded-for"],
    },
  },
  rateLimit: {
    enabled: false, // only in development
    window: 10, // time window in seconds
    max: 100, // max requests in the window
  },
  baseURL: {
    allowedHosts: [
      "localhost:3000",
      "localhost:5173",
      "https://eeb4-223-190-86-73.ngrok-free.app",
      "myapp.com",
      "*.vercel.app",
      ".ngrok-free.app",
    ],
    protocol: process.env.NODE_ENV === "development" ? "http" : "https",
  },
  emailAndPassword: { enabled: true },
  emailVerification: {
    sendOnSignUp: true,
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    },
    gitlab: {
      clientId: process.env.GITLAB_CLIENT_ID,
      clientSecret: process.env.GITLAB_CLIENT_SECRET,
    },
    google: {
      prompt: "select_account",
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
});
