"use client";

import { authClient } from "@/lib/auth-client";
import { useEffect, useState, useCallback } from "react";

export function useAuthClient() {
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const data = await authClient.getSession();
    setSession(data.data);
  }, []);

  useEffect(() => {
    authClient.getSession().then((data) => {
      setSession(data.data);
      setIsLoading(false);
    });

    const unsubscribe = authClient.onSessionChange((newSession) => {
      setSession(newSession);
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  return { session, isLoading, refreshSession };
}
