import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { DashboardNav } from "@/components/dashboard-nav";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { ROLE_LABELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard Admin" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireStaff();

  const items = [
    { href: "/admin", label: "Ringkasan" },
    { href: "/admin/alumni", label: "Data Alumni" },
    { href: "/admin/berita", label: "Berita" },
    { href: "/admin/agenda", label: "Agenda" },
    { href: "/admin/lowongan", label: "Lowongan" },
    { href: "/admin/tracer-study", label: "Tracer Study" },
    ...(user.role === "ADMIN"
      ? [{ href: "/admin/pengguna", label: "Pengguna & Peran" }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} photoUrl={user.profile?.photoUrl} size="md" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Dashboard Admin
            </p>
            <h1 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900">
              {user.name}
              <Badge tone={user.role === "ADMIN" ? "violet" : "sky"}>
                {ROLE_LABELS[user.role] ?? user.role}
              </Badge>
            </h1>
          </div>
        </div>
        <Link
          href="/"
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          Lihat situs publik →
        </Link>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[230px_1fr] lg:gap-8">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DashboardNav items={items} exactRoot="/admin" />
        </aside>
        <div className="mt-6 min-w-0 lg:mt-0">{children}</div>
      </div>
    </div>
  );
}