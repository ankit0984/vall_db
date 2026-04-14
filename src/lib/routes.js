export const HOME_ROUTE = "/";

export const LOGIN_ROUTE = "/auth/login";
export const REGISTER_ROUTE = "/auth/register";
export const FORGOT_PASSWORD_ROUTE = "/auth/forget_password";
export const RESET_PASSWORD_ROUTE = "/auth/reset_password";
export const VERIFY_EMAIL_ROUTE = "/auth/verify-email";
export const VERIFY_OTP_ROUTE = "/auth/verify_otp";
export const TWO_FACTOR_SETUP_ROUTE = "/auth/2fa-setup";
export const TWO_FACTOR_VERIFY_ROUTE = "/auth/2fa-verify";

export const ABOUT_ROUTE = "/about";
export const TERMS_ROUTE = "/terms";
export const PRIVACY_ROUTE = "/privacy";

export const GUEST_ONLY_ROUTES = [
  LOGIN_ROUTE,
  REGISTER_ROUTE,
  FORGOT_PASSWORD_ROUTE,
];

export const PUBLIC_ROUTES = [
  RESET_PASSWORD_ROUTE,
  ABOUT_ROUTE,
  TERMS_ROUTE,
  PRIVACY_ROUTE,
];

export const VERIFY_EMAIL_ROUTES = [VERIFY_EMAIL_ROUTE, VERIFY_OTP_ROUTE];
