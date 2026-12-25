import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { db } from "@/db/client";
import { orders, orderItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyOrderTrackingToken } from "@/lib/orderTracking";

export const metadata: Metadata = {
  title: "Track Your Order - Bean Leaf Brew",
};

const STEPS = [
  { key: "pending", label: "Order Placed", description: "We received your order." },
  { key: "processing", label: "Processing", description: "Your order is being prepared." },
  { key: "shipped", label: "Shipped", description: "Your order is on its way." },
  { key: "delivered", label: "Delivered", description: "Your order has been delivered." },
] as const;

const STATUS_LABEL: Record<string, string> = {
  pending: "Order Placed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatOrderDate(value: string): string {
  const iso = value.includes("T") ? value : `${value.replace(" ", "T")}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function TrackOrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const orderId = verifyOrderTrackingToken(token);
  if (!orderId) notFound();

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order) notFound();

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const isCancelled = order.status === "cancelled";
  const currentStepIndex = STEPS.findIndex((s) => s.key === order.status);
  const orderLabel =
    order.orderNumber ?? `#${order.id.slice(-8).toUpperCase()}`;

  return (
    <>
      <Nav />
      <CartDrawer />
      <main className="min-h-screen bg-white pt-24">
        <div className="mx-auto max-w-3xl px-6 py-12 sm:px-8 sm:py-16">
          <div className="mb-10">
            <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#C9953C]">
              Order Tracking
            </p>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl text-[#1A0E08] md:text-4xl">
                  {isCancelled ? "Order Cancelled" : "Track Your Order"}
                </h1>
                <p className="mt-2 text-sm text-[#8B5E3C]">
                  Order {orderLabel} · Placed on {formatOrderDate(order.createdAt)}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                  order.status === "delivered"
                    ? "bg-green-100 text-green-800"
                    : order.status === "shipped"
                      ? "bg-blue-100 text-blue-800"
                      : order.status === "processing"
                        ? "bg-amber-100 text-amber-800"
                        : order.status === "cancelled"
                          ? "bg-red-100 text-red-800"
                          : "bg-[#EAD9C8] text-[#4A2512]"
                }`}
              >
                {STATUS_LABEL[order.status] ?? order.status}
              </span>
            </div>
          </div>

          {isCancelled ? (
            <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              This order has been cancelled. If you have any questions, please
              contact us at{" "}
              <a
                href="mailto:hello@beanleafbrew.com"
                className="underline underline-offset-2"
              >
                hello@beanleafbrew.com
              </a>
              .
            </div>
          ) : (
            <div className="mb-8 rounded-xl border border-[#e2d5c4] bg-[#fffcf7] p-6 sm:p-8">
              <ol className="grid grid-cols-1 gap-5 sm:grid-cols-4 sm:gap-3">
                {STEPS.map((step, index) => {
                  const isDone = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  return (
                    <li key={step.key} className="relative flex gap-3 sm:block">
                      <div className="flex flex-col items-center sm:flex-row">
                        <span
                          aria-hidden="true"
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            isDone
                              ? "bg-[#1A0E08] text-[#F7F0E6]"
                              : "border border-[#d9c8b5] bg-white text-[#b09a83]"
                          }`}
                        >
                          {isDone ? "✓" : index + 1}
                        </span>
                        {index < STEPS.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`hidden h-0.5 flex-1 sm:ml-2 sm:block ${
                              index < currentStepIndex
                                ? "bg-[#1A0E08]"
                                : "bg-[#e2d5c4]"
                            }`}
                          />
                        )}
                      </div>
                      <div className="sm:mt-3">
                        <p
                          className={`text-sm font-semibold ${
                            isDone ? "text-[#1A0E08]" : "text-[#a3917e]"
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[#8B5E3C]">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {!isCancelled && (order.trackingVendor || order.trackingRef) && (
            <div className="mb-8 rounded-xl border border-[#e2d5c4] bg-[#F7F0E6] p-6">
              <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#8B5E3C]">
                Shipment Tracking
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {order.trackingVendor && (
                  <div>
                    <p className="text-xs text-[#8B5E3C]">Courier</p>
                    <p className="mt-0.5 text-sm font-medium text-[#1A0E08]">
                      {order.trackingVendor}
                    </p>
                  </div>
                )}
                {order.trackingRef && (
                  <div>
                    <p className="text-xs text-[#8B5E3C]">Tracking Reference</p>
                    <p className="mt-0.5 break-all font-mono text-sm font-semibold text-[#1A0E08]">
                      {order.trackingRef}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mb-8 rounded-xl border border-[#e2d5c4] bg-[#fffcf7] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl text-[#1A0E08]">
              Order Summary
            </h2>
            <ul className="divide-y divide-[#ead9c8]">
              {items.map((item) => {
                const options = [item.selectedWeight, item.brewingEquipment]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#1A0E08]">
                        {item.productName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#8B5E3C]">
                        Qty {item.quantity}
                        {options ? ` · ${options}` : ""}
                      </p>
                    </div>
                    <p className="shrink-0 text-[#4A2512]">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 space-y-2 border-t border-[#ead9c8] pt-4 text-sm">
              {order.discount > 0 && (
                <div className="flex justify-between text-[#8B5E3C]">
                  <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                  <span className="text-green-700">
                    -₹{order.discount.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#1A0E08]">
                <span>Total</span>
                <span>₹{order.total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-[#e2d5c4] bg-[#fffcf7] p-6">
              <h2 className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#8B5E3C]">
                Delivery Address
              </h2>
              <p className="text-sm text-[#1A0E08]">{order.customerName}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#4A2512]">
                {order.address}
                <br />
                {order.city}
                {order.state ? `, ${order.state}` : ""} - {order.pincode}
              </p>
            </div>
            <div className="rounded-xl border border-[#e2d5c4] bg-[#fffcf7] p-6">
              <h2 className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#8B5E3C]">
                Need Help?
              </h2>
              <p className="text-sm leading-relaxed text-[#4A2512]">
                Questions about your order? We&apos;re happy to help.
              </p>
              <a
                href="mailto:hello@beanleafbrew.com"
                className="mt-3 inline-block text-sm text-[#1A0E08] underline decoration-[#b99d7e] underline-offset-4 hover:text-[#8f5e3b]"
              >
                hello@beanleafbrew.com
              </a>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/"
              className="inline-block bg-[#1A0E08] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-[#F7F0E6] transition-colors hover:bg-[#4A2512]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
