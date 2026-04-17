import Pusher from "pusher";
import PusherClient from "pusher-js";

function normalizeEnvValue(value: string | undefined): string {
  return (value ?? "")
    .trim()
    .replace(/^['\"]|['\"]$/g, "")
    .trim();
}

function normalizeCluster(raw: string): string {
  const cluster = raw.replace(/[^a-z0-9-]/gi, "").toLowerCase();
  return cluster;
}

function isPlaceholder(value: string): boolean {
  const normalized = value.toLowerCase();
  return (
    !normalized ||
    normalized === "dummy" ||
    normalized === "dummy_key" ||
    normalized === "undefined" ||
    normalized === "null"
  );
}

const isServer = typeof window === "undefined";

const publicKey = normalizeEnvValue(process.env.NEXT_PUBLIC_PUSHER_APP_KEY);
const publicCluster = normalizeCluster(
  normalizeEnvValue(process.env.NEXT_PUBLIC_PUSHER_CLUSTER),
);
const appId = normalizeEnvValue(process.env.PUSHER_APP_ID);
const appSecret = normalizeEnvValue(process.env.PUSHER_APP_SECRET);

const isClientConfigured =
  !isPlaceholder(publicKey) && !isPlaceholder(publicCluster);
const isServerConfigured =
  !isPlaceholder(appId) &&
  !isPlaceholder(appSecret) &&
  !isPlaceholder(publicKey) &&
  !isPlaceholder(publicCluster);

type SafeChannel = {
  bind: (...args: any[]) => void;
  unbind: (...args: any[]) => void;
  unbind_all: () => void;
};

const safeChannel: SafeChannel = {
  bind: () => undefined,
  unbind: () => undefined,
  unbind_all: () => undefined,
};

const safePusherClient = {
  subscribe: () => safeChannel,
  unsubscribe: () => undefined,
} as unknown as PusherClient;

const safePusherServer = {
  trigger: async () => undefined,
} as unknown as Pusher;

export const pusherServer: Pusher = isServer
  ? isServerConfigured
    ? new Pusher({
        appId,
        key: publicKey,
        secret: appSecret,
        cluster: publicCluster,
        useTLS: true,
      })
    : safePusherServer
  : (null as unknown as Pusher);

export const pusherClient: PusherClient = !isServer
  ? isClientConfigured
    ? new PusherClient(publicKey, {
        cluster: publicCluster,
      })
    : safePusherClient
  : (null as unknown as PusherClient);
