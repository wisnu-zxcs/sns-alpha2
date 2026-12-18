"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/modules/navigation/routes";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function NavList({
  items,
  label,
}: {
  items: readonly NavItem[];
  label: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label}>
      <ul className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        {items.map((item) => {
          const base =
            "flex min-h-11 items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm";
          if (item.status === "available" && item.href) {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${base} ${
                    active
                      ? "bg-surface-2 font-semibold text-ink"
                      : "text-ink hover:bg-surface-2"
                  }`}
                >
                  <span>{item.label}</span>
                  <span lang="ja" className="text-xs text-ink-muted">
                    {item.labelJa}
                  </span>
                </Link>
              </li>
            );
          }
          return (
            <li key={item.id}>
              <span
                aria-disabled="true"
                title={`${item.description}. Planned for ${item.plannedPhase}.`}
                className={`${base} cursor-not-allowed text-ink-muted`}
              >
                <span>{item.label}</span>
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[0.7rem]">
                  Planned · {item.plannedPhase}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
