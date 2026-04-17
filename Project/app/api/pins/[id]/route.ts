import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getUserIdFromCookies();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { error: "Pin id is required" },
        { status: 400 },
      );
    }

    const pin = await prisma.pin.findUnique({
      where: { id },
      select: { id: true, userId: true, imageUrl: true, boardId: true },
    });

    if (!pin) {
      return NextResponse.json({ error: "Pin not found" }, { status: 404 });
    }

    if (pin.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.pin.delete({ where: { id: pin.id } });

    if (pin.imageUrl) {
      try {
        await del(pin.imageUrl, {
          token: process.env.BLOB_READ_WRITE_TOKEN,
        });
      } catch (blobError) {
        console.error("Pin deleted but blob cleanup failed:", blobError);
      }
    }

    return NextResponse.json({ success: true, id: pin.id });
  } catch (error) {
    console.error("Delete pin route error:", error);
    return NextResponse.json(
      { error: "Failed to delete pin" },
      { status: 500 },
    );
  }
}
