import { NextRequest, NextResponse } from "next/server";
import { updatePasswordSchema } from "../../auth/utils/validationSchema";
import { getUserIdFromCookies, updateUserPassword } from "@/lib/user.service";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const validation = await updatePasswordSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({
      success: false,
      message: validation.error.issues[0].message,
    });
  }

  const userId = await getUserIdFromCookies();
  if (!userId) {
    return NextResponse.json({
      success: false,
      message: "Unauthorized",
    });
  }

  const result = await updateUserPassword(
    userId,
    body.currentPassword,
    body.newPassword,
  );

  return NextResponse.json(result);
}
