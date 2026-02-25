// import { NextResponse } from "next/server";


// import { getCurrentUser } from "@/lib/auth";

// export async function GET() {
//   const user = await getCurrentUser();
//   return Response.json(user);
// }

// app/api/auth/me/route.ts
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json(user);
  } catch {
    return NextResponse.json(null, { status: 401 });
  }
}
