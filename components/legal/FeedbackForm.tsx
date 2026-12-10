"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

const categories = [
  { value: "general", label: "General feedback" },
  { value: "order", label: "Problem with an order" },
  { value: "delivery", label: "Delivery issue" },
  { value: "refund", label: "Refund question" },
  { value: "merchant", label: "Seller / store feedback" },
  { value: "bug", label: "Something is broken" },
];

export default function FeedbackForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") || "").trim(),
          email: String(data.get("email") || "").trim(),
          category: String(data.get("category") || "general"),
          orderReference: String(data.get("orderReference") || "").trim(),
          message: String(data.get("message") || "").trim(),
        }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok)
        throw new Error(body.error || "Could not send feedback.");

      setStatus("sent");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not send feedback. Please try again.",
      );
    }
  }

  if (status === "sent") {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
          ✓
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-950">
          Thanks for the feedback
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
          We received your message and will follow up by email if a response is
          needed. If your issue is urgent, email support directly.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-900">Name</span>
          <input
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            className="field-input mt-1.5"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-900">Email</span>
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="field-input mt-1.5"
          />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-900">Topic</span>
          <select
            name="category"
            defaultValue="general"
            className="field-input mt-1.5 bg-white"
          >
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-900">
            Order number{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </span>
          <input
            name="orderReference"
            maxLength={64}
            placeholder="e.g. #A1B2C3D4"
            className="field-input mt-1.5"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-900">Message</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={6}
          placeholder="Tell us what happened or what you would like to see improved."
          className="field-input mt-1.5 resize-y"
        />
      </label>

      {status === "error" && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {message}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          By submitting you agree to our{" "}
          <a href="/privacy" className="underline">
            Privacy Policy
          </a>
          .
        </p>

        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send feedback"}
        </button>
      </div>
    </form>
  );
}
