import Link from "next/link";
import { getCurrentUser, isStaff } from "@/lib/dal";
import { logoutAction } from "@/lib/actions/auth";
import { Avatar } from "@/components/avatar";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";

const links = [
  { href: "/alumni", label: "Direktori" },
  { href: "/lowongan", label: "Lowongan" },
  { href: "/berita", label: "Berita" },
  { href: "/agenda", label: "Agenda" },
  { href: "/galeri", label: "Galeri" },
  { href: "/tentang", label: "Tentang" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  const staff = user ? isStaff(user.role) : false;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="h-0.5 bg-gradient-to-r from-brand-500 via-brand-600 to-hero" />
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Navigasi utama">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link
                href={staff ? "/admin" : "/portal"}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
              >
                {staff ? "Dasbor Admin" : "Portal Alumni"}
              </Link>
              <Link
                href="/portal/profil"
                className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 transition hover:border-brand-300"
              >
                <Avatar name={user.name} photoUrl={user.profile?.photoUrl} size="sm" />
                <span className="max-w-28 truncate text-sm font-medium text-slate-700">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  Keluar
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Daftar Alumni
              </Link>
            </>
          )}
        </div>

        <MobileMenu
          signedIn={Boolean(user)}
          isStaff={staff}
          name={user?.name}
        />
      </div>
    </header>
  );
}