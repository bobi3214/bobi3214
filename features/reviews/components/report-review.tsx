"use client";
import { useState } from "react";
export function ReportReview({ reviewId }: { reviewId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("HARASSMENT");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const response = await fetch(`/api/reviews/${reviewId}/report`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason, details: details || null }),
    });
    const body = await response.json();
    setMessage(
      response.ok
        ? "Report submitted for review."
        : (body.error?.message ?? "Unable to submit report"),
    );
    if (response.ok) setOpen(false);
  }
  return (
    <div className="mt-4">
      <button
        type="button"
        className="text-muted-foreground text-sm underline"
        onClick={() => setOpen(!open)}
      >
        Report review
      </button>
      {open && (
        <form
          onSubmit={submit}
          className="bg-muted mt-3 grid gap-3 rounded-2xl p-4"
        >
          <label className="grid gap-1 text-sm">
            Reason
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="rounded-lg border p-2"
            >
              <option value="HARASSMENT">Harassment</option>
              <option value="HATE_OR_ABUSE">Hate or abuse</option>
              <option value="SPAM">Spam</option>
              <option value="FRAUD_OR_SCAM">Fraud or scam</option>
              <option value="PRIVACY_OR_SAFETY">Privacy or safety</option>
              <option value="INACCURATE_CONTENT">Inaccurate content</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Details (optional)
            <textarea
              minLength={10}
              maxLength={2000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="rounded-lg border p-2"
            />
          </label>
          <button className="bg-primary text-primary-foreground w-fit rounded-full px-4 py-2 text-sm">
            Submit report
          </button>
        </form>
      )}
      {message && (
        <p role="status" className="mt-2 text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
