import type { Metadata } from "next";
import { RegisterForm } from "@/components/register-form";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Daftar Alumni" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[1.1fr_0.9fr]">
        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-lg">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Bergabung dengan komunitas alumni
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Buat akun untuk melengkapi profil dan mengakses seluruh layanan
              portal alumni.
            </p>

            <div className="mt-8">
              <RegisterForm />
            </div>
          </div>
        </div>

        <div className="relative hidden overflow-hidden bg-slate-950 p-10 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_#bd3c2c_0%,_#9d2f22_45%,_#431407_85%)]" />
          <div className="relative flex h-full flex-col">
            <Logo light />
            <div className="my-auto">
              <h2 className="text-2xl font-bold leading-tight text-white">
                Satu akun, banyak manfaat.
              </h2>
              <div className="mt-8 space-y-5">
                {[
                  {
                    title: "Direktori alumni",
                    description:
                      "Temukan dan terhubung dengan alumni dari seluruh angkatan.",
                  },
                  {
                    title: "Profil profesional",
                    description:
                      "Tampilkan pengalaman karier dan keahlian Anda kepada jaringan alumni.",
                  },
                  {
                    title: "Tracer study",
                    description:
                      "Kontribusikan data karier untuk pengembangan almamater.",
                  },
                ].map((item, index) => (
                  <div key={item.title} className="flex gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-400/30 bg-brand-400/10 text-xs font-bold text-brand-300">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="relative text-xs text-slate-500">
              Data Anda aman dan hanya digunakan untuk keperluan komunitas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}