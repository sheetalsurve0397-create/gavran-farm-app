import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

const PAYMENT_ID_REGEX = /^pay_[A-Za-z0-9]{14}$/;
let usedPaymentIdsCache: Set<string> | null = null;
let loadPaymentIdsPromise: Promise<Set<string>> | null = null;

async function getUsedPaymentIdsSet(): Promise<Set<string>> {
  if (usedPaymentIdsCache) return usedPaymentIdsCache;
  if (!loadPaymentIdsPromise) {
    loadPaymentIdsPromise = (async () => {
      const set = new Set<string>();
      try {
        const fs = await import("node:fs/promises");
        const path = await import("node:path");
        const filePath = path.resolve(process.cwd(), ".data", "activated-payments.json");
        const raw = await fs.readFile(filePath, "utf-8");
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (typeof item === "string" && PAYMENT_ID_REGEX.test(item)) {
              set.add(item);
            }
          }
        }
      } catch {
        // File doesn't exist yet or edge runtime without fs: fallback to in-memory set
      }
      usedPaymentIdsCache = set;
      return set;
    })();
  }
  return loadPaymentIdsPromise;
}

async function persistUsedPaymentId(paymentId: string): Promise<void> {
  const set = await getUsedPaymentIdsSet();
  set.add(paymentId);
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dirPath = path.resolve(process.cwd(), ".data");
    const filePath = path.join(dirPath, "activated-payments.json");
    await fs.mkdir(dirPath, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify([...set], null, 2), "utf-8");
  } catch {
    // Ignore fs errors in read-only or edge runtimes; memory set remains active
  }
}

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

async function handleVerifyPaymentRequest(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }
  let body: { paymentId?: unknown; plan?: unknown };
  try {
    body = (await request.json()) as { paymentId?: unknown; plan?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: "अवैध विनंती." }, 400);
  }

  const paymentId = typeof body.paymentId === "string" ? body.paymentId.trim() : "";
  const plan = body.plan === "monthly" || body.plan === "yearly" ? body.plan : null;

  if (!PAYMENT_ID_REGEX.test(paymentId)) {
    return jsonResponse(
      {
        ok: false,
        error: "चुकीचा Payment ID! Razorpay Payment ID 'pay_' ने सुरू होऊन पुढे 14 अक्षरे/अंक असणे आवश्यक आहे.",
      },
      400,
    );
  }
  if (!plan) {
    return jsonResponse({ ok: false, error: "कृपया वैध PRO प्लॅन निवडा." }, 400);
  }

  const usedSet = await getUsedPaymentIdsSet();
  if (usedSet.has(paymentId)) {
    return jsonResponse(
      {
        ok: false,
        alreadyUsed: true,
        error: "हा Payment ID आधीच वापरलेला आहे! एक Payment ID फक्त एकदाच वापरता येतो.",
      },
      409,
    );
  }

  await persistUsedPaymentId(paymentId);
  return jsonResponse({ ok: true, paymentId, plan }, 200);
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/api/verify-payment") {
        return await handleVerifyPaymentRequest(request);
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
