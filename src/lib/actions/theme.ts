"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isTheme, THEME_COOKIE } from "@/lib/theme";

export async function setThemeAction(formData: FormData) {
  const theme = String(formData.get("theme") ?? "");
  if (!isTheme(theme)) return;

  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE, theme, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  const user = await getCurrentUser();
  if (user) {
    db.prepare("UPDATE users SET theme = ? WHERE id = ?").run(theme, user.id);
  }

  revalidatePath("/", "layout");
}
