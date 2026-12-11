"use client";

import { useState } from "react";

export function SentryTestButtons() {
  const [serverStatus, setServerStatus] = useState("");

  async function triggerServerError() {
    setServerStatus("Sending server test...");
    const response = await fetch("/api/test-sentry-working", {
      method: "POST",
    });

    setServerStatus(
      response.status === 500
        ? "The server returned the expected HTTP 500. Check Sentry Issues for the test error."
        : `Unexpected response: HTTP ${response.status}.`,
    );
  }

  return (
    <section className="mt-10 grid gap-5 sm:grid-cols-2">
      <div className="border border-border-brown p-6">
        <h2 className="font-serif text-2xl font-semibold">Browser error</h2>
        <p className="mt-2 text-sm leading-6">
          Throws an uncaught error in the browser when clicked.
        </p>
        <button
          type="button"
          onClick={() => {
            throw new Error("Sentry browser test error from /test-sentry-working");
          }}
          className="mt-5 min-h-11 bg-espresso px-5 py-2 text-sm font-semibold text-beige"
        >
          Trigger browser error
        </button>
      </div>

      <div className="border border-border-brown p-6">
        <h2 className="font-serif text-2xl font-semibold">Server error</h2>
        <p className="mt-2 text-sm leading-6">
          Sends a protected request that throws on the server.
        </p>
        <button
          type="button"
          onClick={triggerServerError}
          className="mt-5 min-h-11 bg-espresso px-5 py-2 text-sm font-semibold text-beige"
        >
          Trigger server error
        </button>
        <p className="mt-4 min-h-6 text-sm" role="status" aria-live="polite">
          {serverStatus}
        </p>
      </div>
    </section>
  );
}
