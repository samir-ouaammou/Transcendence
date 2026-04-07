









import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/user.service";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json(user);
  } catch {
    return NextResponse.json(null, { status: 401 });
  }
}
