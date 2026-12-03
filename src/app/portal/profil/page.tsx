import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/profile-form";
import { successBannerClass } from "@/lib/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profil Saya" };

export default async function PortalProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireUser("/portal/profil");
  const { saved } = await searchParams;

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { profile: true },
  });

  if (!fullUser) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Profil saya
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Perbarui data pribadi, pendidikan, dan karier Anda. Perubahan pada
          profil publik akan langsung tampil di direktori alumni.
        </p>
      </div>

      {saved === "1" && (
        <div className={successBannerClass}>
          Profil berhasil disimpan.
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <ProfileForm
          defaults={{
            name: fullUser.name,
            email: fullUser.email,
            profile: fullUser.profile
              ? {
                  nim: fullUser.profile.nim,
                  angkatan: fullUser.profile.angkatan,
                  jurusan: fullUser.profile.jurusan,
                  fakultas: fullUser.profile.fakultas,
                  noHp: fullUser.profile.noHp,
                  alamat: fullUser.profile.alamat,
                  pekerjaan: fullUser.profile.pekerjaan,
                  perusahaan: fullUser.profile.perusahaan,
                  jabatan: fullUser.profile.jabatan,
                  linkedin: fullUser.profile.linkedin,
                  bio: fullUser.profile.bio,
                  photoUrl: fullUser.profile.photoUrl,
                  isPublic: fullUser.profile.isPublic,
                }
              : null,
          }}
        />
      </div>
    </div>
  );
}