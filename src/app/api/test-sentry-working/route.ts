import { requireAdmin } from "@/lib/adminAuth";

export async function POST() {
  const unauthorized = await requireAdmin();
  if (unauthorized) {
    return unauthorized;
  }

  throw new Error("Sentry server test error from /test-sentry-working");
}
