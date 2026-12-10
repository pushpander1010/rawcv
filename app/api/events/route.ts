// Resend webhook endpoint — receives inbound/status events from Resend
// Docs: https://resend.com/docs/dashboard/webhooks/introduction
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { Resend } from "resend";

function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: "invalid_request", message }, { status: 400 });
}

export const POST = async (request: NextRequest) => {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!webhookSecret || !resendApiKey) {
    console.error("[events] Resend webhook environment is not configured");
    return NextResponse.json(
      { error: "webhook_not_configured", message: "Webhook endpoint is not configured." },
      { status: 503 }
    );
  }

  // Svix/Resend signature headers (support both naming schemes).
  const id =
    request.headers.get("svix-id") ?? request.headers.get("webhook-id");
  const timestamp =
    request.headers.get("svix-timestamp") ?? request.headers.get("webhook-timestamp");
  const signature =
    request.headers.get("svix-signature") ?? request.headers.get("webhook-signature");

  if (!id || !timestamp || !signature) {
    return badRequest("Missing webhook signature headers.");
  }

  // Verify against the RAW body — never parse before verifying.
  let payload: string;
  try {
    payload = await request.text();
  } catch {
    return badRequest("Could not read webhook payload.");
  }
  if (!payload) {
    return badRequest("Empty webhook payload.");
  }

  try {
    const resend = new Resend(resendApiKey);
    resend.webhooks.verify({
      payload,
      headers: { id, timestamp, signature },
      webhookSecret,
    });
  } catch {
    return badRequest("Invalid webhook signature.");
  }

  // Verified. Intentionally generic: never echo the payload or log event content.
  return NextResponse.json({ received: true });
};
