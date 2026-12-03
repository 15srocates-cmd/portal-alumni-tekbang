"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type DashboardNavProps = {
  items: Array<{ href: string; label: string }>;
  exactRoot?: string;
};

export function DashboardNav({ items, exactRoot }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm lg:flex-col lg:overflow-visible"
      aria-label="Navigasi dasbor"
    >
      {items.map((item) => {
        const active =
          pathname === exactRoot && item.href === exactRoot
            ? true
            : item.href === exactRoot
              ? false
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-lg px-3.5 py-2.5 text-sm font-medium transition lg:shrink",
              active
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}