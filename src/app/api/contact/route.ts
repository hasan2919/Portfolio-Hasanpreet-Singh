import { isContactSubmissionReady } from "@/lib/contact-readiness";
import { sendContactEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateContactForm } from "@/lib/validation";
import type { ApiResponse } from "@/types";

/* =========================================
   CONTACT API
   POST /api/contact

   Order of checks:
   1. Rate limit (per client IP; shared Redis store in production)
   2. Origin, content type and body size
   3. JSON parsing
   4. Spam checks (honeypot, minimum fill time)
   5. Server-side validation
   6. Submission ready (email + shared rate limit)
   7. Email delivery via sendContactEmail

   No request data is ever logged.
========================================= */

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MIN_FILL_TIME_MS = 3000;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

function json(
  body: ApiResponse,
  status: number,
  headers: Record<string, string> = {}
) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";

  return `contact:${ip}`;
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");

  // Non-browser clients may omit Origin. They are still
  // subject to every other check.
  if (!origin) {
    return true;
  }

  try {
    const originHost = new URL(origin).host;
    const requestHost =
      request.headers.get("x-forwarded-host") ??
      request.headers.get("host");

    return Boolean(requestHost) && originHost === requestHost;
  } catch {
    return false;
  }
}

async function readBodyWithLimit(
  request: Request,
  limit: number
): Promise<string | null> {
  const declared = Number(request.headers.get("content-length"));

  if (Number.isFinite(declared) && declared > limit) {
    return null;
  }

  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    received += value.byteLength;

    if (received > limit) {
      await reader.cancel();
      return null;
    }

    chunks.push(value);
  }

  const buffer = new Uint8Array(received);
  let offset = 0;

  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(buffer);
}

const GENERIC_REJECTION =
  "Your message could not be processed. Please email me directly instead.";

export async function POST(request: Request) {
  // 1. Rate limiting
  const rate = await checkRateLimit(
    getClientKey(request),
    RATE_LIMIT,
    RATE_WINDOW_MS
  );

  if (!rate.allowed) {
    return json(
      {
        success: false,
        message:
          "Too many messages were sent recently. Please wait a few minutes or email me directly.",
      },
      429,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  // 2. Origin, content type and size
  if (!isAllowedOrigin(request)) {
    return json({ success: false, message: GENERIC_REJECTION }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().startsWith("application/json")) {
    return json(
      { success: false, message: "Requests must be sent as JSON." },
      415
    );
  }

  let rawBody: string | null;

  try {
    rawBody = await readBodyWithLimit(request, MAX_BODY_BYTES);
  } catch {
    return json({ success: false, message: GENERIC_REJECTION }, 400);
  }

  if (rawBody === null) {
    return json(
      { success: false, message: "The message is too large." },
      413
    );
  }

  // 3. JSON parsing
  let payload: unknown;

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json(
      { success: false, message: "The request body is not valid JSON." },
      400
    );
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return json(
      { success: false, message: "The request body must be a JSON object." },
      400
    );
  }

  // 4. Spam checks. These fields are removed before
  // validation because the schema is strict.
  const { website, startedAt, ...fields } = payload as Record<
    string,
    unknown
  >;

  if (typeof website === "string" && website.trim() !== "") {
    return json({ success: false, message: GENERIC_REJECTION }, 400);
  }

  if (startedAt !== undefined) {
    const elapsed =
      typeof startedAt === "number" ? Date.now() - startedAt : Number.NaN;

    if (
      !Number.isFinite(elapsed) ||
      elapsed < MIN_FILL_TIME_MS ||
      elapsed > MAX_FORM_AGE_MS
    ) {
      return json({ success: false, message: GENERIC_REJECTION }, 400);
    }
  }

  // 5. Server-side validation
  const validation = validateContactForm(fields);

  if (!validation.success) {
    return json(
      {
        success: false,
        message: "Please correct the highlighted fields.",
        errors: validation.errors as Record<string, string[]>,
      },
      422
    );
  }

  // 6. Never pretend a message was sent.
  if (!isContactSubmissionReady()) {
    return json(
      {
        success: false,
        message:
          "Online sending is unavailable right now, so your message was not sent. Please send it from your email app instead.",
      },
      503
    );
  }

  // 7. Email delivery
  const result = await sendContactEmail(validation.data);

  if (!result.success) {
    const status =
      result.code === "NOT_CONFIGURED"
        ? 503
        : result.code === "INVALID_INPUT"
          ? 422
          : 502;

    return json(
      {
        success: false,
        message:
          result.code === "INVALID_INPUT"
            ? "Please correct the highlighted fields."
            : "Your message could not be sent right now. Please email me directly.",
      },
      status
    );
  }

  return json(
    {
      success: true,
      message:
        "Thank you! Your message has been sent. I'll get back to you soon.",
    },
    200
  );
}
