import Pusher from "pusher";
import PusherClient from "pusher-js";

function normalizeEnvValue(value: string | undefined): string {
  return (value ?? "").trim().replace(/^['\"]|['\"]$/g, "").trim();
}

function requireEnv(name: string, value: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function normalizeCluster(raw: string): string {
  const cluster = raw.replace(/[^a-z0-9-]/gi, "").toLowerCase();
  if (!cluster) {
    throw new Error("Invalid NEXT_PUBLIC_PUSHER_CLUSTER value");
  }
  return cluster;
}

const isServer = typeof window === "undefined";

// Use direct NEXT_PUBLIC access so Next.js can inline them into client bundles.
const publicKey = normalizeEnvValue(process.env.NEXT_PUBLIC_PUSHER_APP_KEY);
const publicCluster = normalizeCluster(
  requireEnv("NEXT_PUBLIC_PUSHER_CLUSTER", normalizeEnvValue(process.env.NEXT_PUBLIC_PUSHER_CLUSTER))
);

export const pusherServer: Pusher = isServer
  ? new Pusher({
      appId: requireEnv("PUSHER_APP_ID", normalizeEnvValue(process.env.PUSHER_APP_ID)),
      key: requireEnv("NEXT_PUBLIC_PUSHER_APP_KEY", publicKey),
      secret: requireEnv("PUSHER_APP_SECRET", normalizeEnvValue(process.env.PUSHER_APP_SECRET)),
      cluster: publicCluster,
      useTLS: true,
    })
  : (null as unknown as Pusher);

export const pusherClient: PusherClient = !isServer
  ? new PusherClient(requireEnv("NEXT_PUBLIC_PUSHER_APP_KEY", publicKey), {
      cluster: publicCluster,
    })
  : (null as unknown as PusherClient);
