"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { isStaff } from "@/lib/dal";
import {
  loginSchema,
  registerSchema,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validation";

function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export async function loginAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.trim().toLowerCase() },
  });

  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { message: "Email atau kata sandi salah." };
  }

  await createSession(user);

  const next = safeNext(formData.get("next"));
  if (next) redirect(next);

  redirect(isStaff(user.role) ? "/admin" : "/portal");
}

export async function registerAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    angkatan: formData.get("angkatan"),
    jurusan: formData.get("jurusan"),
    nim: formData.get("nim"),
  });

  if (!parsed.success) {
    return { errors: zodFieldErrors(parsed.error) };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return { errors: { email: ["Email sudah terdaftar. Silakan masuk."] } };
  }

  const nim = parsed.data.nim?.trim() || null;
  if (nim) {
    const existingNim = await prisma.alumniProfile.findUnique({
      where: { nim },
      select: { id: true },
    });
    if (existingNim) {
      return { errors: { nim: ["NIM sudah terdaftar."] } };
    }
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  let user;
  try {
    user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: "ALUMNI",
        profile: {
          create: {
            angkatan: parsed.data.angkatan,
            jurusan: parsed.data.jurusan,
            nim,
            isPublic: true,
          },
        },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        errors: {
          email: ["Email atau NIM sudah terdaftar. Silakan masuk."],
        },
      };
    }
    throw error;
  }

  await createSession(user);
  redirect("/portal");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}