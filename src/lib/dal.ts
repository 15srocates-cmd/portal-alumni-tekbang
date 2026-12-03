import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, decryptSession } from "@/lib/session-core";

export const STAFF_ROLES = ["ADMIN", "PENGURUS"] as const;

export function isStaff(role: string) {
  return (STAFF_ROLES as readonly string[]).includes(role);
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await decryptSession(token);

  if (!session?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      profile: {
        select: { id: true, isPublic: true, verified: true, photoUrl: true },
      },
    },
  });

  return user;
});

export async function requireUser(nextPath = "/portal") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}

export async function requireStaff(nextPath = "/admin") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!isStaff(user.role)) {
    redirect("/portal");
  }

  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/admin/pengguna")}`);
  }

  if (user.role !== "ADMIN") {
    redirect("/admin");
  }

  return user;
}