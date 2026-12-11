import { api, ApiError, errorMessage } from "@/lib/api";
import { navigate } from "@/lib/navigation";
import { sessionKey } from "@/lib/queries";
import { queryClient } from "@/lib/query-client";

export type LoginState = { error?: string };

/**
 * Where to go after signing in: back to the page that asked, else the module
 * launcher. The browser's own URL parser decides whether `next` stays on this
 * site, so no spelling of another host ("//evil", "/\evil", a tab after the
 * slash) gets through.
 */
export function safeNext(next: string | null | undefined) {
  const here = window.location.origin;
  try {
    const url = new URL(next || "/", here);
    if (url.origin === here) return url.pathname + url.search + url.hash;
  } catch {
    // Not a URL at all, such as "// not a host".
  }
  return "/";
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
