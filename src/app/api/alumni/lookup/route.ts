import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const nim = request.nextUrl.searchParams.get("nim")?.trim().replace(/\s+/g, "");
  if (!nim || nim.length < 3) {
    return NextResponse.json({ found: false });
  }

  const profile = await prisma.alumniProfile.findUnique({
    where: { nim },
    select: {
      nim: true,
      angkatan: true,
      jurusan: true,
      alamat: true,
      bidangKerja: true,
      claimed: true,
      user: { select: { name: true } },
    },
  });

  if (!profile) {
    return NextResponse.json({ found: false });
  }

  if (profile.claimed) {
    return NextResponse.json({ found: true, alreadyClaimed: true });
  }

  return NextResponse.json({
    found: true,
    alreadyClaimed: false,
    name: profile.user.name,
    angkatan: profile.angkatan,
    jurusan: profile.jurusan,
    domisili: profile.alamat,
    bidangKerja: profile.bidangKerja,
  });
}
