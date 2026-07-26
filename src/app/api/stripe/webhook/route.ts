import { headers } from "next/headers";
import Stripe from "stripe";
import { api } from "@convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

// This route must run per-request (it verifies a Stripe signature and writes to Convex);
// never static-analyze / prerender it at build time.
export const dynamic = "force-dynamic";

// Lazily construct Stripe per-request so importing this route at build time doesn't
// require STRIPE_SECRET_KEY (module-scope construction throws when it's unset).
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-08-27.basil",
  });
}

// Lazily construct the Convex client too — module-scope construction with an undefined
// NEXT_PUBLIC_CONVEX_URL throws "Client created with undefined deployment address" during
// `next build` (Vercel imports the route to collect page data before env is available).
function getConvex() {
  return new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
}

export async function POST(req: Request) {
  const stripe = getStripe();
  const convex = getConvex();
  const body = await req.text();
  const signature = (await headers()).get("Stripe-Signature") as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.metadata?.userId && session.subscription) {
        // Retrieve the subscription to get the real currentPeriodEnd
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string) as Stripe.Subscription;
        await convex.mutation(api.subscriptions.updateSubscription, {
          userId: session.metadata.userId,
          plan: (session.metadata.plan || "pro") as any,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: subscription.id,
          status: "active",
          currentPeriodEnd: (subscription as any).current_period_end * 1000,
        });
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      // Look up user by stripeSubscriptionId index — no metadata dependency
      await convex.mutation(api.subscriptions.updateSubscriptionStatus, {
        stripeSubscriptionId: subscription.id,
        status:
          subscription.status === "active" ? "active" :
          subscription.status === "canceled" ? "canceled" : "past_due",
        currentPeriodEnd: (subscription as any).current_period_end * 1000,
      });
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await convex.mutation(api.subscriptions.cancelSubscription, {
        stripeSubscriptionId: subscription.id,
      });
      break;
    }

    case "invoice.payment_succeeded": {
      // No action needed — subscription.updated fires with the new period
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const stripeSubscriptionId = (invoice as any).subscription as string | null;
      if (stripeSubscriptionId) {
        await convex.mutation(api.subscriptions.handlePaymentFailed, {
          stripeSubscriptionId,
        });
      }
      break;
    }
  }

  return new Response(null, { status: 200 });
}
