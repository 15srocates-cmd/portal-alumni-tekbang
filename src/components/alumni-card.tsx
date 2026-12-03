import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/utils";

type AlumniCardProps = {
  profile: {
    id: string;
    angkatan: number;
    jurusan: string;
    pekerjaan: string | null;
    perusahaan: string | null;
    photoUrl: string | null;
    verified: boolean;
    user: { name: string };
  };
};

export function AlumniCard({ profile }: AlumniCardProps) {
  return (
    <Link
      href={`/alumni/${profile.id}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-center gap-3.5">
        <Avatar name={profile.user.name} photoUrl={profile.photoUrl} size="md" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-brand-700">
              {profile.user.name}
            </h3>
            {profile.verified && (
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0 text-emerald-600"
                role="img"
                aria-label="Terverifikasi"
              >
                <path d="M12 2.5 14.4 5l3.4-.3.7 3.3 2.8 2-1.7 3 1.1 3.2-3.1 1.3-1.9 2.8-3-1.2-3 1.2-1.9-2.8-3.1-1.3L5.9 13l-1.7-3 2.8-2 .7-3.3L11.1 5 12 2.5Z" />
                <path d="m9.2 11.6 1.9 1.9 3.7-3.7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            Angkatan {profile.angkatan} · {profile.jurusan}
          </p>
        </div>
      </div>

      <div className="mt-4 flex-1">
        {profile.pekerjaan || profile.perusahaan ? (
          <p className="text-sm text-slate-600">
            {[profile.pekerjaan, profile.perusahaan]
              .filter(Boolean)
              .join(" di ")}
          </p>
        ) : (
          <p className="text-sm text-slate-400">Belum mengisi informasi karier.</p>
        )}
      </div>

      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
        Lihat profil
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true">
          <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}

export function AlumniGrid({
  profiles,
  className,
}: {
  profiles: AlumniCardProps["profile"][];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {profiles.map((profile) => (
        <AlumniCard key={profile.id} profile={profile} />
      ))}
    </div>
  );
}