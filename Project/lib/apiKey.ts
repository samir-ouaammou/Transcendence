// lib/apiKey.ts

import { NextRequest } from "next/server";

export function validateApiKey(req: NextRequest) {
  const apiKey = req.headers.get("x-api-key");

  if (!apiKey || apiKey !== process.env.PUBLIC_API_KEY) {
    return false;
  }

  return true;
}