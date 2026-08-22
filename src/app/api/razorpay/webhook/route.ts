import { headers } from "next/headers";
import crypto from "crypto";
import { api } from "@convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

// This route must run per-request (it verifies a Razorpay signature and writes to
// Convex); never static-analyze / prerender it at build time.
export const dynamic = "force-dynamic";

// Lazily construct the Convex client per-request so importing this route at build
// time doesn't require NEXT_PUBLIC_CONVEX_URL (module-scope construction throws
// when it's unset).
function getConvex() {
  return new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
}

function isValidSignature(body: string, signature: string, secret: string) {
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const expectedBuf = Buffer.from(expected);
  const signatureBuf = Buffer.from(signature);
  return (
    expectedBuf.length === signatureBuf.length &&
    crypto.timingSafeEqual(expectedBuf, signatureBuf)
  );
}

export async function POST(req: Request) {
  const convex = getConvex();
  const body = await req.text();
  const signature = (await headers()).get("x-razorpay-signature");

  if (!signature || !isValidSignature(body, signature, process.env.RAZORPAY_WEBHOOK_SECRET!)) {
    return new Response("Webhook Error: invalid signature", { status: 400 });
  }

  const event = JSON.parse(body);

  switch (event.event) {
    case "subscription.activated":
    case "subscription.charged": {
      const subscription = event.payload?.subscription?.entity;
      if (subscription?.notes?.userId) {
        await convex.mutation(api.subscriptions.updateSubscription, {
          userId: subscription.notes.userId,
          plan: (subscription.notes.plan || "pro") as any,
          razorpayCustomerId: subscription.customer_id,
          razorpaySubscriptionId: subscription.id,
          status: "active",
          currentPeriodEnd: subscription.current_end
            ? subscription.current_end * 1000
            : undefined,
        });
      }
      break;
    }

    case "subscription.pending":
    case "subscription.halted": {
      const subscription = event.payload?.subscription?.entity;
      if (subscription?.id) {
        await convex.mutation(api.subscriptions.updateSubscriptionStatus, {
          razorpaySubscriptionId: subscription.id,
          status: "past_due",
          currentPeriodEnd: subscription.current_end
            ? subscription.current_end * 1000
            : Date.now(),
        });
      }
      break;
    }

    case "subscription.cancelled":
    case "subscription.completed": {
      const subscription = event.payload?.subscription?.entity;
      if (subscription?.id) {
        await convex.mutation(api.subscriptions.cancelSubscription, {
          razorpaySubscriptionId: subscription.id,
        });
      }
      break;
    }

    case "payment.failed": {
      const payment = event.payload?.payment?.entity;
      const razorpaySubscriptionId = payment?.subscription_id as string | undefined;
      if (razorpaySubscriptionId) {
        await convex.mutation(api.subscriptions.handlePaymentFailed, {
          razorpaySubscriptionId,
        });
      }
      break;
    }
  }

  return new Response(null, { status: 200 });
}
