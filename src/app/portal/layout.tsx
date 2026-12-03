import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { DashboardNav } from "@/components/dashboard-nav";
import { Avatar } from "@/components/avatar";

export const metadata: Metadata = { title: "Portal Alumni" };

const items = [
  { href: "/portal", label: "Ringkasan" },
  { href: "/portal/profil", label: "Profil Saya" },
  { href: "/portal/lowongan", label: "Lowongan Saya" },
  { href: "/portal/tracer-study", label: "Tracer Study" },
];

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} photoUrl={user.profile?.photoUrl} size="md" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Portal Alumni
            </p>
            <h1 className="text-lg font-bold text-slate-900">{user.name}</h1>
          </div>
        </div>
        {user.profile?.isPublic && (
          <Link
            href={`/alumni/${user.profile.id}`}
            className="text-sm font-semibold text-brand-700 hover:underline"
          >
            Lihat profil publik →
          </Link>
        )}
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DashboardNav items={items} exactRoot="/portal" />
        </aside>
        <div className="mt-6 min-w-0 lg:mt-0">{children}</div>
      </div>
    </div>
  );
}