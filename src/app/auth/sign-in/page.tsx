import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/shell/sign-out-button";
import { getOwner } from "@/lib/auth/owner";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;

  let owner = null;
  try {
    owner = await getOwner();
  } catch (error) {
    // Misconfiguration must be visible in logs, but must not lock the page.
    console.error("Owner lookup failed on sign-in page", error);
  }
  if (owner) redirect("/");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-6">
        <p className="font-serif text-3xl font-semibold tracking-wide">SNS</p>
        <p className="text-sm text-ink-muted">Specified Nihon-go Skills</p>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-6">
        <h1 className="mb-1 font-serif text-xl font-semibold">Owner sign in</h1>
        <p className="mb-4 text-sm text-ink-muted">
          This is a private learning studio for one person. There is no public
          sign-up.
        </p>
        {reason === "not-owner" && (
          <div
            role="alert"
            className="mb-4 space-y-2 rounded-xl bg-warning-bg p-3 text-sm text-warning-ink"
          >
            <p>
              ⚠ Please sign in as the owner. If you are already signed in with
              another account, sign out first.
            </p>
            <SignOutButton />
          </div>
        )}
        <SignInForm />
      </div>
    </main>
  );
}
