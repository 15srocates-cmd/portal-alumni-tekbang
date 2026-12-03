"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { getString } from "@/lib/validation";

function revalidateEvent(slug: string) {
  revalidatePath("/agenda");
  revalidatePath(`/agenda/${slug}`);
  revalidatePath("/admin/agenda");
  revalidatePath("/portal");
  revalidatePath("/");
}

export async function toggleRsvpAction(formData: FormData) {
  const user = await requireUser("/agenda");
  const eventId = getString(formData, "eventId");

  if (!eventId) redirect("/agenda");

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { slug: true, status: true, startAt: true },
  });

  if (!event || event.status !== "PUBLISHED") redirect("/agenda");

  if (event.startAt < new Date()) {
    redirect(`/agenda/${event.slug}?rsvp=closed`);
  }

  const existing = await prisma.eventRsvp.findUnique({
    where: { eventId_userId: { eventId, userId: user.id } },
    select: { id: true },
  });

  if (existing) {
    await prisma.eventRsvp.delete({ where: { id: existing.id } });
    revalidateEvent(event.slug);
    redirect(`/agenda/${event.slug}?rsvp=cancelled`);
  }

  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.event.findUnique({
        where: { id: eventId },
        select: { quota: true },
      });

      if (!current) throw new Error("NOT_FOUND");

      if (current.quota !== null) {
        const registered = await tx.eventRsvp.count({ where: { eventId } });
        if (registered >= current.quota) throw new Error("FULL");
      }

      await tx.eventRsvp.create({
        data: { eventId, userId: user.id },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "FULL") {
      redirect(`/agenda/${event.slug}?rsvp=full`);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      redirect("/agenda");
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      redirect(`/agenda/${event.slug}?rsvp=ok`);
    }
    throw error;
  }

  revalidateEvent(event.slug);
  redirect(`/agenda/${event.slug}?rsvp=ok`);
}