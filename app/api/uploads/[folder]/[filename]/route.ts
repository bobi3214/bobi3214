import { NextResponse } from "next/server";
import { readProfileImage } from "@/lib/storage/local";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ folder: string; filename: string }> },
) {
  const { folder, filename } = await params;
  try {
    if (folder === "messages") {
      const user = await getCurrentUser();
      if (!user) return new NextResponse(null, { status: 404 });
      const allowed = await prisma.message.findFirst({
        where: {
          mediaStorageKey: `${folder}/${filename}`,
          conversation: {
            participants: { some: { userId: user.id, leftAt: null } },
          },
        },
        select: { id: true },
      });
      if (!allowed) return new NextResponse(null, { status: 404 });
    }
    const data = await readProfileImage(`${folder}/${filename}`);
    const extension = filename.split(".").pop();
    const type =
      extension === "png"
        ? "image/png"
        : extension === "webp"
          ? "image/webp"
          : "image/jpeg";
    return new NextResponse(data, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
