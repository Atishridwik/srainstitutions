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
  }, []);

  return { session, isLoading, refreshSession };
}
