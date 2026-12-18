import { describe, expect, it } from "vitest";
import { isBlockedAuthPath, isOwnerEmail } from "@/lib/auth/owner-check";

describe("isOwnerEmail", () => {
  it("matches case-insensitively and ignores surrounding whitespace", () => {
    expect(isOwnerEmail(" Owner@Example.com ", "owner@example.com")).toBe(true);
  });

  it("rejects a different email", () => {
    expect(isOwnerEmail("other@example.com", "owner@example.com")).toBe(false);
  });

  it("denies when either side is missing (fail closed)", () => {
    expect(isOwnerEmail(undefined, "owner@example.com")).toBe(false);
    expect(isOwnerEmail("owner@example.com", undefined)).toBe(false);
    expect(isOwnerEmail("", "")).toBe(false);
    expect(isOwnerEmail(null, null)).toBe(false);
  });

  it("does not match on a prefix or suffix", () => {
    expect(isOwnerEmail("owner@example.com.evil.io", "owner@example.com")).toBe(
      false,
    );
    expect(isOwnerEmail("xowner@example.com", "owner@example.com")).toBe(false);
  });
});

describe("isBlockedAuthPath", () => {
  it("blocks registration", () => {
    expect(isBlockedAuthPath(["sign-up", "email"])).toBe(true);
  });

  it("blocks social, magic-link, otp, phone, and anonymous sign-in", () => {
    for (const second of [
      "social",
      "magic-link",
      "email-otp",
      "phone-number",
      "anonymous",
    ]) {
      expect(isBlockedAuthPath(["sign-in", second])).toBe(true);
    }
  });

  it("blocks OAuth callbacks, account linking, organization and admin", () => {
    expect(isBlockedAuthPath(["callback", "google"])).toBe(true);
    expect(isBlockedAuthPath(["link-social"])).toBe(true);
    expect(isBlockedAuthPath(["organization", "create"])).toBe(true);
    expect(isBlockedAuthPath(["admin", "list-users"])).toBe(true);
  });

  it("allows email sign-in, session, sign-out, and password change", () => {
    expect(isBlockedAuthPath(["sign-in", "email"])).toBe(false);
    expect(isBlockedAuthPath(["get-session"])).toBe(false);
    expect(isBlockedAuthPath(["sign-out"])).toBe(false);
    expect(isBlockedAuthPath(["change-password"])).toBe(false);
  });

  it("blocks a bare sign-in path with no method", () => {
    expect(isBlockedAuthPath(["sign-in"])).toBe(true);
  });
});
