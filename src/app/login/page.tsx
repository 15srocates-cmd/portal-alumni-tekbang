import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Masuk" };

function safeNext(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return undefined;
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-brand-900 p-10 lg:block">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-hero/20 blur-3xl" />
          <div className="relative flex h-full flex-col">
            <Logo light />
            <div className="my-auto">
              <h1 className="text-3xl font-bold leading-tight text-white">
                Selamat datang kembali.
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-100">
                Masuk untuk memperbarui profil, mengisi tracer study, dan
                menjelajahi direktori alumni.
              </p>
              <ul className="mt-8 space-y-3 text-sm text-brand-50">
                {[
                  "Kelola profil dan info karier Anda",
                  "Terhubung dengan sesama alumni",
                  "Isi tracer study almamater",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-400/20 text-brand-200">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="relative text-xs text-brand-200/70">
              © {new Date().getFullYear()} Ikatan Alumni Tekbang
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-md">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Masuk ke portal
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Gunakan email dan kata sandi akun alumni Anda.
            </p>

            <div className="mt-8">
              <LoginForm next={safeNext(next)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}