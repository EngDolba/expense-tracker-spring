import { api, ApiError, errorMessage } from "@/lib/api";
import { navigate } from "@/lib/navigation";
import { sessionKey } from "@/lib/queries";
import { queryClient } from "@/lib/query-client";

export type LoginState = { error?: string };

/** Only same-site paths: "//evil.example" and "/\evil" would leave the app. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard";
}

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { error: "Enter your username and password." };
  try {
    await api("/api/auth/login", { json: { username, password } });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return { error: "The username or password is incorrect." };
    return { error: errorMessage(error) };
  }
  await queryClient.invalidateQueries({ queryKey: sessionKey });
  navigate(safeNext(String(formData.get("next") ?? "")), { replace: true });
  return {};
}

export async function logout() {
  try {
    await api("/api/auth/logout", { method: "POST" });
  } finally {
    queryClient.clear();
    navigate("/login", { replace: true });
  }
}
