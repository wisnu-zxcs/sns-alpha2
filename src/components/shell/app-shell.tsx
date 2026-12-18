import Link from "next/link";
import { primaryNav, secondaryNav } from "@/modules/navigation/routes";
import { appVersion } from "@/lib/version";
import { NavList } from "./nav-list";
import { SignOutButton } from "./sign-out-button";

export function AppShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid min-h-screen max-w-6xl md:grid-cols-[17rem_1fr]">
      <aside className="border-b border-line p-4 md:sticky md:top-0 md:h-screen md:overflow-y-auto md:border-b-0 md:border-r md:p-5">
        <Link href="/" className="mb-4 block rounded-xl px-2">
          <span className="font-serif text-2xl font-semibold tracking-wide">
            SNS
          </span>
          <span className="block text-xs text-ink-muted">
            Specified Nihon-go Skills
          </span>
        </Link>
        <div className="space-y-4">
          <NavList items={primaryNav} label="Primary" />
          <div className="hidden border-t border-line pt-4 md:block">
            <NavList items={secondaryNav} label="Secondary" />
          </div>
        </div>
        <div className="mt-4 md:hidden">
          <NavList items={secondaryNav} label="Secondary (mobile)" />
        </div>
        <div className="mt-6 hidden space-y-2 border-t border-line pt-4 text-xs text-ink-muted md:block">
          <p className="break-all">{email}</p>
          <SignOutButton className="min-h-11 w-full rounded-xl border border-line px-3 py-2 text-sm text-ink hover:bg-surface-2 disabled:opacity-60" />
          <p>Version {appVersion} · pre-1.0</p>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 md:px-8">
          {children}
        </main>
        <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 text-xs text-ink-muted md:hidden">
          <span>v{appVersion} · pre-1.0</span>
          <SignOutButton />
        </footer>
      </div>
    </div>
  );
}
