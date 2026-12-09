"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { login, logout, getSessionUser } from "@/lib/auth";
import { countAdmins, setSetting } from "@/lib/db";

export type AuthState = { error?: string };

export async function loginAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  if (!username || !password) return { error: "Username and password required." };

  const ok = await login(username, password);
  if (!ok) return { error: "Invalid credentials." };

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/admin");
}

export type SaveState = { ok?: boolean; error?: string };

export async function saveSubmissionAction(
  _prev: SaveState,
  formData: FormData
): Promise<SaveState> {
  const user = await getSessionUser();
  if (!user) return { error: "Not authenticated." };
  if (countAdmins() === 0) return { error: "No admin configured." };

  const url = String(formData.get("url") || "").trim();
  const label = String(formData.get("label") || "").trim() || "Submissions";
  const status = formData.get("status") === "on" ? "on" : "off";

  if (status === "on") {
    if (!url) return { error: "URL required when status is ON." };
    try {
      const parsed = new URL(url);
      if (!/^https?:$/.test(parsed.protocol)) throw new Error("bad protocol");
    } catch {
      return { error: "Enter a valid http(s) URL." };
    }
  }

  const a = setSetting("submission_url", url);
  const b = setSetting("submission_label", label);
  const c = setSetting("submission_status", status);
  const d = setSetting("submission_saved_by", user);
  if (!a || !b || !c || !d) return { error: "Database unavailable — could not save." };

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}
