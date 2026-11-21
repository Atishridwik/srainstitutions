export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...init });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error || "The request could not be completed.");
  return data;
}

export const write = (method: string, data: unknown) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

export const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Please try again.";

export async function signOut() {
  await api("/api/auth/sign-out", write("POST", {}));
  window.location.assign("/login");
}
