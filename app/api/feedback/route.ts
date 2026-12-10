import { NextResponse } from "next/server";
import { Resend } from "resend";
import { COMPANY } from "@/lib/legal/company";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type FeedbackPayload = {
  name?: string;
  email?: string;
  category?: string;
  orderReference?: string;
  message?: string;
};

const ALLOWED_CATEGORIES = new Set([
  "general",
  "order",
  "delivery",
  "refund",
  "merchant",
  "bug",
]);

// Very small in-memory throttle. Per-instance only: it stops casual abuse on a
// single serverless instance without needing extra infrastructure.
const recentSubmissions = new Map<string, number>();
const THROTTLE_MS = 30_000;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded ? forwarded.split(",")[0] : "unknown").trim();
}

export async function POST(request: Request) {
  try {
    const payload = (await request
      .json()
      .catch(() => null)) as FeedbackPayload | null;
    if (!payload) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const name = clean(payload.name, 120);
    const email = clean(payload.email, 254).toLowerCase();
    const category = clean(payload.category, 32) || "general";
    const orderReference = clean(payload.orderReference, 64);
    const message = clean(payload.message, 4000);

    if (!name || !message) {
      return NextResponse.json(
        { error: "Name and message are required." },
        { status: 400 },
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 },
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please add a little more detail." },
        { status: 400 },
      );
    }

    const safeCategory = ALLOWED_CATEGORIES.has(category)
      ? category
      : "general";

    const key = clientKey(request);
    const last = recentSubmissions.get(key) || 0;
    if (Date.now() - last < THROTTLE_MS) {
      return NextResponse.json(
        { error: "Please wait a moment before sending another message." },
        { status: 429 },
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from =
      process.env.RESEND_FROM_EMAIL ||
      process.env.EMAIL_FROM ||
      "StoreForge <onboarding@resend.dev>";

    if (!apiKey) {
      console.error("Feedback received but RESEND_API_KEY is not configured.");
      return NextResponse.json(
        { error: "Feedback is temporarily unavailable. Please email support." },
        { status: 503 },
      );
    }

    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from,
      to: [COMPANY.supportEmail],
      replyTo: email,
      subject: `[StoreForge feedback] ${safeCategory}${orderReference ? ` · ${orderReference}` : ""}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6;">
          <h2 style="margin: 0 0 16px;">New StoreForge feedback</h2>
          <table style="border-collapse: collapse;">
            <tr><td style="padding: 4px 12px 4px 0;"><strong>Name</strong></td><td>${escapeHtml(name)}</td></tr>
            <tr><td style="padding: 4px 12px 4px 0;"><strong>Email</strong></td><td>${escapeHtml(email)}</td></tr>
            <tr><td style="padding: 4px 12px 4px 0;"><strong>Topic</strong></td><td>${escapeHtml(safeCategory)}</td></tr>
            <tr><td style="padding: 4px 12px 4px 0;"><strong>Order</strong></td><td>${escapeHtml(orderReference || "—")}</td></tr>
          </table>
          <div style="margin-top: 20px; padding: 16px; border-radius: 12px; background: #f8fafc; white-space: pre-wrap;">
            ${escapeHtml(message)}
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Feedback email failed:", error);
      return NextResponse.json(
        { error: "Could not send feedback right now. Please try again." },
        { status: 502 },
      );
    }

    recentSubmissions.set(key, Date.now());
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Feedback submission failed:", error);
    return NextResponse.json(
      { error: "Could not send feedback right now." },
      { status: 500 },
    );
  }
}
