"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/owner";
import { parseSettingsForm } from "@/modules/settings/schema";
import { saveSettings } from "@/modules/settings/service";

export type SettingsState = {
  status: "idle" | "saved" | "error";
  message?: string;
};

export async function saveSettingsAction(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  // Authorization is enforced here, independent of the page or proxy.
  const owner = await requireOwner();
  const parsed = parseSettingsForm(formData);
  if (!parsed.ok) return { status: "error", message: parsed.error };
  await saveSettings(owner.id, parsed.data);
  revalidatePath("/", "layout");
  return { status: "saved", message: "Settings saved." };
}
