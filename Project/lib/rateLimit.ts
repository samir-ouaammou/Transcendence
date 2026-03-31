// lib/rateLimit.ts

const map = new Map<string, { count: number; time: number }>();

export function rateLimit(ip: string) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 10;

  if (!map.has(ip)) {
    map.set(ip, { count: 1, time: now });
    return true;
  }

  const data = map.get(ip)!;

  if (now - data.time > windowMs) {
    map.set(ip, { count: 1, time: now });
    return true;
  }

  if (data.count >= maxRequests) {
    return false;
  }

  data.count++;
  return true;
}