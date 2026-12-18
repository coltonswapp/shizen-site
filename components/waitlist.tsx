"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

const OPEN_EVENT = "shizen:open-waitlist";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = { message: string; kind?: "ok" | "error" };

/** Opens the site-wide waitlist dialog (mounted once in the root layout). */
export function openWaitlist() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** The email form. Posts to /api/waitlist, which stores to the existing Cloudflare KV list. */
export function WaitlistForm({
  autoFocus = false,
  onAttempt,
}: {
  autoFocus?: boolean;
  /** Called once per valid submit, before the request (the inline CTA counts it as a click). */
  onAttempt?: () => void;
}) {
  const inputId = useId();
  const [status, setStatus] = useState<Status>({ message: "" });
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") || "").trim();
    if (!EMAIL_RE.test(email)) {
      setStatus({ message: "Need a real email.", kind: "error" });
      return;
    }

    onAttempt?.();
    setBusy(true);
    setStatus({ message: "Joining…" });
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setStatus({ message: "You’re already on the list.", kind: "ok" });
      } else if (!res.ok) {
        setStatus({ message: body.error || "Couldn’t join just now. Try again.", kind: "error" });
      } else {
        form.reset();
        setStatus({ message: "You’re on the list. We’ll write when it’s ready.", kind: "ok" });
      }
    } catch {
      setStatus({ message: "Couldn’t reach the waitlist. Try again.", kind: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="waitlist" noValidate onSubmit={onSubmit}>
      <label className="sr-only" htmlFor={inputId}>Email</label>
      <input
        id={inputId}
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@email.com"
        required
        autoFocus={autoFocus}
      />
      <button type="submit" disabled={busy}>Join the waitlist</button>
      <p className={"form-status" + (status.kind ? ` ${status.kind}` : "")} role="status" aria-live="polite">
        {status.message}
      </p>
    </form>
  );
}

/** The modal version, opened by any <Cta> in the waitlist stage. */
export function WaitlistDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => {
      dialogRef.current?.showModal();
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  return (
    <dialog ref={dialogRef} className="join" aria-labelledby="waitlist-title" onClose={() => setOpen(false)}>
      <h2 id="waitlist-title">Join the waitlist</h2>
      <p className="sub">We’ll write when it’s ready for iPhone.</p>
      {/* Remount on each open so focus lands in the field and old status clears. */}
      {open && <WaitlistForm autoFocus />}
      <button type="button" className="join-close" onClick={() => dialogRef.current?.close()}>
        Close
      </button>
    </dialog>
  );
}
