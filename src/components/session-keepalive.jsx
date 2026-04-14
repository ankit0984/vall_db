"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useEffect, useEffectEvent } from "react";
import { authClient } from "@/lib/auth-client";

const SESSION_REFRESH_INTERVAL = 5 * 60 * 1000;

export function SessionKeepAlive() {
  const pathname = usePathname();
  const router = useRouter();

  const redirectToLogin = useEffectEvent(() => {
    startTransition(() => {
      router.replace("/auth/login");
    });
  });

  const refreshSession = useEffectEvent(async () => {
    if (
      typeof document !== "undefined" &&
      document.visibilityState === "hidden"
    ) {
      return;
    }

    const { data, error } = await authClient.getSession();

    if (!data && (!error || error.status === 401)) {
      redirectToLogin();
    }
  });

  useEffect(() => {
    if (!pathname || pathname.startsWith("/auth")) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void refreshSession();
    }, SESSION_REFRESH_INTERVAL);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refreshSession();
      }
    };

    const handleFocus = () => {
      void refreshSession();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    void refreshSession();

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [pathname, refreshSession]);

  return null;
}
