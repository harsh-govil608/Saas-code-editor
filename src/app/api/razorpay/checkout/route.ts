import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export const dynamic = "force-dynamic";

// Lazily construct the Razorpay client per-request. Constructing at module scope
// throws when RAZORPAY_KEY_SECRET isn't set during `next build` (which imports the
// route to collect metadata). A module import must not require a runtime secret.
function getRazorpay() {
  return new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
}

export async function POST(req: Request) {
  try {
    const razorpay = getRazorpay();
    const { planId, userId, email, plan } = await req.json();

    if (!planId || !userId || !email) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      // Razorpay subscriptions require a finite total_count of billing cycles —
      // there's no "unlimited" option. 120 monthly cycles (10 years) stands in for
      // an indefinite subscription; it renews automatically each cycle until the
      // user cancels, same as the Stripe subscription this replaced.
      total_count: 120,
      // Pro got a 14-day trial via Stripe's trial_period_days; Razorpay has no
      // trial concept for subscriptions, so start_at delays the first charge instead.
      start_at:
        plan === "pro"
          ? Math.floor(Date.now() / 1000) + 14 * 24 * 60 * 60
          : undefined,
      notes: {
        userId,
        plan,
        email,
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("Razorpay checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create subscription" },
      { status: 500 }
    );
  }
}
