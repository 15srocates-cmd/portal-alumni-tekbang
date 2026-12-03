"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireStaff } from "@/lib/dal";
import { parseWibDateTime, slugify } from "@/lib/utils";
import {
  eventSchema,
  getString,
  newsSchema,
  nullable,
  roleSchema,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validation";

async function uniqueNewsSlug(title: string, excludeId?: string) {
  const base = slugify(title) || "berita";
  let slug = base;
  let counter = 2;

  while (
    await prisma.news.findFirst({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}

async function uniqueEventSlug(title: string, excludeId?: string) {
  const base = slugify(title) || "agenda";
  let slug = base;
  let counter = 2;

  while (
    await prisma.event.findFirst({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}

export async function saveNewsAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireStaff("/admin/berita");
  const id = getString(formData, "id") || null;

  const parsed = newsSchema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    status: formData.get("status"),
    coverImage: formData.get("coverImage"),
    publishedAt: formData.get("publishedAt"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  const { title, excerpt, content, status, coverImage, publishedAt } =
    parsed.data;

  const publishedDate =
    status === "PUBLISHED"
      ? (publishedAt ? parseWibDateTime(publishedAt) : null) ?? new Date()
      : null;

  if (id) {
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) return { message: "Berita tidak ditemukan." };

    await prisma.news.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        status,
        coverImage: nullable(coverImage),
        publishedAt: publishedDate,
      },
    });

    revalidatePath("/berita");
    revalidatePath(`/berita/${existing.slug}`);
    revalidatePath("/admin/berita");
    revalidatePath("/");
    redirect("/admin/berita?saved=1");
  }

  const slug = await uniqueNewsSlug(title);

  await prisma.news.create({
    data: {
      title,
      slug,
      excerpt,
      content,
      status,
      coverImage: nullable(coverImage),
      publishedAt: publishedDate,
      authorId: user.id,
    },
  });

  revalidatePath("/berita");
  revalidatePath("/admin/berita");
  revalidatePath("/");
  redirect("/admin/berita?saved=1");
}

export async function deleteNewsAction(formData: FormData) {
  await requireStaff("/admin/berita");
  const id = getString(formData, "id");
  if (!id) redirect("/admin/berita");

  const existing = await prisma.news.findUnique({
    where: { id },
    select: { slug: true },
  });

  await prisma.news.delete({ where: { id } });

  revalidatePath("/berita");
  if (existing) revalidatePath(`/berita/${existing.slug}`);
  revalidatePath("/admin/berita");
  revalidatePath("/");
  redirect("/admin/berita?deleted=1");
}

export async function saveEventAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireStaff("/admin/agenda");
  const id = getString(formData, "id") || null;

  const parsed = eventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    location: formData.get("location"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    quota: formData.get("quota"),
    status: formData.get("status"),
    coverImage: formData.get("coverImage"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  const {
    title,
    description,
    location,
    startAt,
    endAt,
    quota,
    status,
    coverImage,
  } = parsed.data;

  const startDate = parseWibDateTime(startAt);
  const endDate = endAt?.trim() ? parseWibDateTime(endAt) : null;

  if (!startDate) {
    return { errors: { startAt: ["Tanggal mulai tidak valid."] } };
  }

  const data = {
    title,
    description,
    location,
    startAt: startDate,
    endAt: endDate,
    quota: quota ?? null,
    status,
    coverImage: nullable(coverImage),
  };

  if (id) {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) return { message: "Agenda tidak ditemukan." };

    await prisma.event.update({ where: { id }, data });

    revalidatePath("/agenda");
    revalidatePath(`/agenda/${existing.slug}`);
    revalidatePath("/admin/agenda");
    revalidatePath("/");
    redirect("/admin/agenda?saved=1");
  }

  const slug = await uniqueEventSlug(title);
  await prisma.event.create({ data: { ...data, slug } });

  revalidatePath("/agenda");
  revalidatePath("/admin/agenda");
  revalidatePath("/");
  redirect("/admin/agenda?saved=1");
}

export async function deleteEventAction(formData: FormData) {
  await requireStaff("/admin/agenda");
  const id = getString(formData, "id");
  if (!id) redirect("/admin/agenda");

  const existing = await prisma.event.findUnique({
    where: { id },
    select: { slug: true },
  });

  await prisma.event.delete({ where: { id } });

  revalidatePath("/agenda");
  if (existing) revalidatePath(`/agenda/${existing.slug}`);
  revalidatePath("/admin/agenda");
  revalidatePath("/");
  redirect("/admin/agenda?deleted=1");
}

export async function toggleAlumniVisibilityAction(formData: FormData) {
  await requireStaff("/admin/alumni");
  const profileId = getString(formData, "profileId");
  if (!profileId) redirect("/admin/alumni");

  const profile = await prisma.alumniProfile.findUnique({
    where: { id: profileId },
    select: { isPublic: true },
  });

  if (profile) {
    await prisma.alumniProfile.update({
      where: { id: profileId },
      data: { isPublic: !profile.isPublic },
    });
  }

  revalidatePath("/alumni");
  revalidatePath(`/alumni/${profileId}`);
  revalidatePath("/admin/alumni");
}

export async function setAlumniVerificationAction(formData: FormData) {
  await requireStaff("/admin/alumni");
  const profileId = getString(formData, "profileId");
  if (!profileId) redirect("/admin/alumni");

  const verified = formData.get("verified") === "1";

  const profile = await prisma.alumniProfile.update({
    where: { id: profileId },
    data: {
      verified,
      verifiedAt: verified ? new Date() : null,
    },
    select: { userId: true },
  });

  revalidatePath("/alumni");
  revalidatePath(`/alumni/${profileId}`);
  revalidatePath("/admin/alumni");
  revalidatePath("/portal");
  revalidatePath("/");
  if (profile.userId) revalidatePath("/portal/profil");
}

export async function deleteAlumniAction(formData: FormData) {
  const staff = await requireStaff("/admin/alumni");
  const userId = getString(formData, "userId");
  if (!userId || userId === staff.id) redirect("/admin/alumni");

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (target?.role === "ALUMNI") {
    await prisma.user.delete({ where: { id: userId } });
  }

  revalidatePath("/alumni");
  revalidatePath("/admin/alumni");
  redirect("/admin/alumni?deleted=1");
}

export async function updateUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = getString(formData, "userId");
  const parsed = roleSchema.safeParse(formData.get("role"));

  if (!userId || !parsed.success) {
    redirect("/admin/pengguna?error=invalid");
  }

  if (userId === admin.id) {
    redirect("/admin/pengguna?error=self");
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!target) {
    redirect("/admin/pengguna?error=missing");
  }

  if (target.role === "ADMIN" && parsed.data !== "ADMIN") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) {
      redirect("/admin/pengguna?error=last-admin");
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role: parsed.data },
  });

  revalidatePath("/admin/pengguna");
  redirect("/admin/pengguna?saved=1");
}