import { AppShell } from "@/components/shell/app-shell";
import { requireOwner } from "@/lib/auth/owner";
import { getSettings } from "@/modules/settings/service";

// Private, per-owner data: never statically rendered or shared-cached.
export const dynamic = "force-dynamic";

export default async function PrivateLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const owner = await requireOwner();
  const settings = await getSettings(owner.id);

  return (
    <div
      data-theme={settings.theme}
      data-text-size={settings.jpTextSize}
      className="min-h-screen bg-bg text-ink"
    >
      <a
        href="#main"
        className="sr-only rounded-lg bg-primary px-3 py-2 text-on-primary focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10"
      >
        Skip to content
      </a>
      <AppShell email={owner.email}>{children}</AppShell>
    </div>
  );
}
