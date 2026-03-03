import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromCookies, updateUserInfo } from "@/lib/user.service";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const userId = await getUserIdFromCookies();

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  const result = await updateUserInfo(userId, body);

  return NextResponse.json(result);
}
