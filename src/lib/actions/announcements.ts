"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isStaff, requireUser } from "@/lib/dal";
import { slugify } from "@/lib/utils";
import {
  announcementSchema,
  getString,
  nullable,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validation";

async function uniqueAnnouncementSlug(title: string, excludeId?: string) {
  const base = slugify(title) || "lowongan";
  let slug = base;
  let counter = 2;

  while (
    await prisma.announcement.findFirst({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}

export async function saveAnnouncementAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser("/lowongan/baru");
  const id = getString(formData, "id") || null;

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    company: formData.get("company"),
    location: formData.get("location"),
    type: formData.get("type"),
    salary: formData.get("salary"),
    contact: formData.get("contact"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  const data = parsed.data;
  const staff = isStaff(user.role);

  if (id) {
    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) return { message: "Lowongan tidak ditemukan." };

    if (existing.authorId !== user.id && !staff) {
      return { message: "Anda tidak berwenang mengubah lowongan ini." };
    }

    const slug =
      existing.title === data.title
        ? existing.slug
        : await uniqueAnnouncementSlug(data.title, existing.id);

    await prisma.announcement.update({
      where: { id },
      data: {
        title: data.title,
        slug,
        company: data.company,
        location: data.location,
        type: data.type,
        salary: nullable(data.salary),
        contact: data.contact,
        description: data.description,
        source: staff ? "PENGURUS" : "ANGGOTA",
        authorName: user.name,
      },
    });

    revalidatePath("/lowongan");
    revalidatePath(`/lowongan/${existing.slug}`);
    revalidatePath(`/lowongan/${slug}`);
    revalidatePath("/portal/lowongan");
    revalidatePath("/admin/lowongan");
    revalidatePath("/");
    redirect("/portal/lowongan?saved=1");
  }

  const slug = await uniqueAnnouncementSlug(data.title);

  await prisma.announcement.create({
    data: {
      title: data.title,
      slug,
      company: data.company,
      location: data.location,
      type: data.type,
      salary: nullable(data.salary),
      contact: data.contact,
      description: data.description,
      source: staff ? "PENGURUS" : "ANGGOTA",
      status: "PUBLISHED",
      authorId: user.id,
      authorName: user.name,
    },
  });

  revalidatePath("/lowongan");
  revalidatePath("/portal/lowongan");
  revalidatePath("/admin/lowongan");
  revalidatePath("/");
  redirect(`/lowongan/${slug}?saved=1`);
}

export async function deleteAnnouncementAction(formData: FormData) {
  const user = await requireUser("/portal/lowongan");
  const id = getString(formData, "id");
  if (!id) redirect("/portal/lowongan");

  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: { slug: true, authorId: true },
  });

  if (!existing) {
    redirect("/portal/lowongan?deleted=1");
  }

  if (existing.authorId !== user.id && !isStaff(user.role)) {
    redirect("/portal/lowongan?error=forbidden");
  }

  await prisma.announcement.delete({ where: { id } });

  revalidatePath("/lowongan");
  revalidatePath(`/lowongan/${existing.slug}`);
  revalidatePath("/portal/lowongan");
  revalidatePath("/admin/lowongan");
  revalidatePath("/");

  const requestedNext = getString(formData, "next");
  const next =
    requestedNext.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : isStaff(user.role)
        ? "/admin/lowongan"
        : "/portal/lowongan";

  redirect(`${next}${next.includes("?") ? "&" : "?"}deleted=1`);
}