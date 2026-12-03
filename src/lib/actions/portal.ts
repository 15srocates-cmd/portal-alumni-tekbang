"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import {
  nullable,
  profileSchema,
  tracerStudySchema,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validation";

export async function updateProfileAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser("/portal/profil");

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    nim: formData.get("nim"),
    angkatan: formData.get("angkatan"),
    jurusan: formData.get("jurusan"),
    fakultas: formData.get("fakultas"),
    noHp: formData.get("noHp"),
    alamat: formData.get("alamat"),
    pekerjaan: formData.get("pekerjaan"),
    perusahaan: formData.get("perusahaan"),
    jabatan: formData.get("jabatan"),
    linkedin: formData.get("linkedin"),
    bio: formData.get("bio"),
    photoUrl: formData.get("photoUrl"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  const data = parsed.data;
  const nim = nullable(data.nim);

  if (nim) {
    const existingNim = await prisma.alumniProfile.findFirst({
      where: { nim, NOT: { userId: user.id } },
      select: { id: true },
    });

    if (existingNim) {
      return { errors: { nim: ["NIM sudah digunakan alumni lain."] } };
    }
  }

  const isPublic = formData.get("isPublic") === "on";

  await prisma.user.update({
    where: { id: user.id },
    data: { name: data.name },
  });

  await prisma.alumniProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      nim,
      angkatan: data.angkatan,
      jurusan: data.jurusan,
      fakultas: nullable(data.fakultas),
      noHp: nullable(data.noHp),
      alamat: nullable(data.alamat),
      pekerjaan: nullable(data.pekerjaan),
      perusahaan: nullable(data.perusahaan),
      jabatan: nullable(data.jabatan),
      linkedin: nullable(data.linkedin),
      bio: nullable(data.bio),
      photoUrl: nullable(data.photoUrl),
      isPublic,
    },
    update: {
      nim,
      angkatan: data.angkatan,
      jurusan: data.jurusan,
      fakultas: nullable(data.fakultas),
      noHp: nullable(data.noHp),
      alamat: nullable(data.alamat),
      pekerjaan: nullable(data.pekerjaan),
      perusahaan: nullable(data.perusahaan),
      jabatan: nullable(data.jabatan),
      linkedin: nullable(data.linkedin),
      bio: nullable(data.bio),
      photoUrl: nullable(data.photoUrl),
      isPublic,
    },
  });

  revalidatePath("/portal");
  revalidatePath("/portal/profil");
  revalidatePath("/alumni");
  revalidatePath("/admin/alumni");

  redirect("/portal/profil?saved=1");
}

export async function saveTracerStudyAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser("/portal/tracer-study");

  const parsed = tracerStudySchema.safeParse({
    graduationYear: formData.get("graduationYear"),
    employmentStatus: formData.get("employmentStatus"),
    company: formData.get("company"),
    position: formData.get("position"),
    salaryRange: formData.get("salaryRange"),
    waitMonths: formData.get("waitMonths"),
    fieldMatch: formData.get("fieldMatch"),
    feedback: formData.get("feedback"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  if (!user.profile) {
    return {
      message: "Lengkapi profil alumni terlebih dahulu sebelum mengisi tracer study.",
    };
  }

  const data = parsed.data;

  await prisma.tracerStudy.upsert({
    where: { alumniProfileId: user.profile.id },
    create: {
      alumniProfileId: user.profile.id,
      graduationYear: data.graduationYear ?? null,
      employmentStatus: data.employmentStatus,
      company: nullable(data.company),
      position: nullable(data.position),
      salaryRange: nullable(data.salaryRange),
      waitMonths: data.waitMonths ?? null,
      fieldMatch: nullable(data.fieldMatch),
      feedback: nullable(data.feedback),
    },
    update: {
      graduationYear: data.graduationYear ?? null,
      employmentStatus: data.employmentStatus,
      company: nullable(data.company),
      position: nullable(data.position),
      salaryRange: nullable(data.salaryRange),
      waitMonths: data.waitMonths ?? null,
      fieldMatch: nullable(data.fieldMatch),
      feedback: nullable(data.feedback),
    },
  });

  revalidatePath("/portal");
  revalidatePath("/portal/tracer-study");
  revalidatePath("/admin/tracer-study");

  redirect("/portal/tracer-study?saved=1");
}