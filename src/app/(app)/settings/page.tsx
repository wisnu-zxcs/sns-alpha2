import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth/owner";
import { getSettings } from "@/modules/settings/service";
import { PasswordForm } from "./password-form";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const owner = await requireOwner();
  const values = await getSettings(owner.id);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold">Settings</h1>
        <p className="text-ink-muted">
          Display, comfort, and pacing. Saved privately in your database.
        </p>
      </header>
      <SettingsForm values={values} />
      <PasswordForm />
    </div>
  );
}
