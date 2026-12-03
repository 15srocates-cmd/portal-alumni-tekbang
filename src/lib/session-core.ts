import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "alumni_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export type SessionPayload = {
  userId: string;
  role: string;
  name: string;
  expiresAt: number;
};

const DEVELOPMENT_SECRET = "development-secret-change-me-please";

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET wajib diatur di lingkungan produksi.");
    }
    return new TextEncoder().encode(DEVELOPMENT_SECRET);
  }

  if (process.env.NODE_ENV === "production" && secret.length < 32) {
    throw new Error("SESSION_SECRET produksi minimal 32 karakter.");
  }

  return new TextEncoder().encode(secret);
}

export async function encryptSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function decryptSession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    if (typeof payload.userId !== "string" || typeof payload.role !== "string") {
      return null;
    }

    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}