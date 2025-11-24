import { headers } from "next/headers";
import Stripe from "stripe";
import { api } from "../../../../../convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-01-27.acacia",
});

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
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
      
      if (session.metadata?.userId) {
        await convex.mutation(api.subscriptions.updateSubscription, {
          userId: session.metadata.userId as any,
          plan: session.metadata.plan as any,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          status: "active",
        });
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      
      if (subscription.metadata?.userId) {
        await convex.mutation(api.subscriptions.updateSubscriptionStatus, {
          stripeSubscriptionId: subscription.id,
          status: subscription.status === "active" ? "active" : 
                 subscription.status === "canceled" ? "canceled" : "past_due",
          currentPeriodEnd: subscription.current_period_end * 1000,
        });
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      
      if (subscription.metadata?.userId) {
        await convex.mutation(api.subscriptions.cancelSubscription, {
          stripeSubscriptionId: subscription.id,
        });
      }
      break;
    }

    case "invoice.payment_succeeded": {
      const invoice = event.data.object as Stripe.Invoice;
      console.log("Payment succeeded for invoice:", invoice.id);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      
      if (invoice.subscription_details?.metadata?.userId) {
        await convex.mutation(api.notifications.createNotification, {
          userId: invoice.subscription_details.metadata.userId as any,
          type: "system_update",
          title: "Payment Failed",
          message: "Your payment failed. Please update your payment method to continue using premium features.",
          actionUrl: "/settings/billing",
        });
      }
      break;
    }
  }

  return new Response(null, { status: 200 });
}