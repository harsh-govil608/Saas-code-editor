"use client";

import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Check, X, Sparkles, Zap, Building2, Loader2 } from "lucide-react";
import Script from "next/script";
import { toast } from "react-hot-toast";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const plans = [
  {
    id: "free",
    name: "Free",
    description: "Perfect for getting started",
    price: { monthly: 0, annual: 0 },
    features: [
      { name: "3 interviews per month", included: true },
      { name: "50 code executions per month", included: true },
      { name: "Basic code editor", included: true },
      { name: "1GB storage", included: true },
      { name: "Community support", included: true },
      { name: "Real-time collaboration", included: false },
      { name: "AI code assistance", included: false },
      { name: "Advanced analytics", included: false },
      { name: "Priority support", included: false },
      { name: "Custom integrations", included: false },
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For professional developers",
    price: { monthly: 49, annual: 470 },
    features: [
      { name: "50 interviews per month", included: true },
      { name: "1000 code executions per month", included: true },
      { name: "Advanced code editor", included: true },
      { name: "10GB storage", included: true },
      { name: "Priority support", included: true },
      { name: "Real-time collaboration", included: true },
      { name: "AI code assistance", included: true },
      { name: "Advanced analytics", included: true },
      { name: "Export & API access", included: true },
      { name: "Custom integrations", included: false },
    ],
    cta: "Start Free Trial",
    popular: true,
    razorpayPlanId: process.env.NEXT_PUBLIC_RAZORPAY_PRO_PLAN_ID,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For teams and organizations",
    price: { monthly: 299, annual: 2870 },
    features: [
      { name: "Unlimited interviews", included: true },
      { name: "Unlimited code executions", included: true },
      { name: "Enterprise code editor", included: true },
      { name: "100GB+ storage", included: true },
      { name: "Dedicated support", included: true },
      { name: "Real-time collaboration", included: true },
      { name: "AI code assistance", included: true },
      { name: "Advanced analytics", included: true },
      { name: "Export & API access", included: true },
      { name: "Custom integrations", included: true },
      { name: "SSO & SAML", included: true },
      { name: "SLA guarantee", included: true },
      { name: "White-label options", included: true },
    ],
    cta: "Contact Sales",
    popular: false,
    razorpayPlanId: process.env.NEXT_PUBLIC_RAZORPAY_ENTERPRISE_PLAN_ID,
  },
];

export default function PricingPage() {
  const { user } = useUser();
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");
  const [loading, setLoading] = useState<string | null>(null);
  
  const subscription = useQuery(api.subscriptions.getMySubscription);
  const limits = useQuery(api.subscriptions.checkSubscriptionLimits);

  const handleSubscribe = async (planId: string, razorpayPlanId?: string) => {
    if (!user) {
      toast.error("Please sign in to subscribe");
      return;
    }

    if (planId === "free") {
      toast.success("You're on the free plan!");
      return;
    }

    if (planId === "enterprise") {
      window.location.href = "mailto:sales@codereditor.com?subject=Enterprise%20Plan%20Inquiry";
      return;
    }

    if (!razorpayPlanId) {
      toast.error("Invalid plan configuration");
      return;
    }

    setLoading(planId);

    try {
      const response = await fetch("/api/razorpay/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planId: razorpayPlanId,
          userId: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          plan: planId,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to start checkout");

      if (typeof window.Razorpay === "undefined") {
        throw new Error("Razorpay failed to load");
      }

      const razorpay = new window.Razorpay({
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: "SaaS Code Editor",
        description: `${planId === "pro" ? "Pro" : "Enterprise"} Plan Subscription`,
        prefill: { email: user.primaryEmailAddress?.emailAddress },
        theme: { color: "#6366f1" },
        handler: () => {
          window.location.href = "/dashboard?success=true";
        },
        modal: {
          ondismiss: () => setLoading(null),
        },
      });

      razorpay.open();
      setLoading(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to start checkout");
      setLoading(null);
    }
  };

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">
          Choose Your Perfect Plan
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Start free, upgrade when you need more power
        </p>
        
        <div className="flex items-center justify-center gap-4">
          <span className={cn(
            "text-sm font-medium",
            billingPeriod === "monthly" ? "text-foreground" : "text-muted-foreground"
          )}>
            Monthly
          </span>
          <Switch
            checked={billingPeriod === "annual"}
            onCheckedChange={(checked) => setBillingPeriod(checked ? "annual" : "monthly")}
          />
          <span className={cn(
            "text-sm font-medium",
            billingPeriod === "annual" ? "text-foreground" : "text-muted-foreground"
          )}>
            Annual
            <Badge variant="default" className="ml-2">Save 20%</Badge>
          </span>
        </div>
      </div>

      {subscription && subscription.plan !== "free" && (
        <div className="mb-8 p-4 bg-accent/50 rounded-lg text-center">
          <p className="text-sm">
            You're currently on the <Badge>{subscription.plan}</Badge> plan
            {subscription.currentPeriodEnd && (
              <span className="ml-2">
                (renews {new Date(subscription.currentPeriodEnd).toLocaleDateString()})
              </span>
            )}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={cn(
              "relative h-full flex flex-col",
              plan.popular && "border-primary shadow-lg scale-105"
            )}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  {plan.id === "pro" && <Zap className="h-5 w-5 text-yellow-500" />}
                  {plan.id === "enterprise" && <Building2 className="h-5 w-5 text-purple-500" />}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    ${plan.price[billingPeriod]}
                  </span>
                  <span className="text-muted-foreground ml-2">
                    /{billingPeriod === "monthly" ? "month" : "year"}
                  </span>
                </div>
              </CardHeader>
              
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature.name} className="flex items-start gap-2">
                      {feature.included ? (
                        <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                      ) : (
                        <X className="h-5 w-5 text-gray-400 shrink-0 mt-0.5" />
                      )}
                      <span className={cn(
                        "text-sm",
                        !feature.included && "text-muted-foreground"
                      )}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  disabled={loading === plan.id || subscription?.plan === plan.id}
                  onClick={() => handleSubscribe(plan.id, plan.razorpayPlanId)}
                >
                  {loading === plan.id ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : subscription?.plan === plan.id ? (
                    "Current Plan"
                  ) : (
                    plan.cta
                  )}
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {limits && (
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Your Current Usage</CardTitle>
            <CardDescription>
              Track your usage against your plan limits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Interviews</span>
                  <span className="text-sm text-muted-foreground">
                    {limits.usage.interviews} / {limits.limits.maxInterviews === -1 ? "∞" : limits.limits.maxInterviews}
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{
                      width: limits.limits.maxInterviews === -1 
                        ? "0%" 
                        : `${(limits.usage.interviews / limits.limits.maxInterviews) * 100}%`
                    }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Code Executions</span>
                  <span className="text-sm text-muted-foreground">
                    {limits.usage.executions} / {limits.limits.maxCodeExecutions === -1 ? "∞" : limits.limits.maxCodeExecutions}
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{
                      width: limits.limits.maxCodeExecutions === -1 
                        ? "0%" 
                        : `${(limits.usage.executions / limits.limits.maxCodeExecutions) * 100}%`
                    }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Storage</span>
                  <span className="text-sm text-muted-foreground">
                    {limits.usage.storage}GB / {limits.limits.maxStorageGB}GB
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{
                      width: `${(limits.usage.storage / limits.limits.maxStorageGB) * 100}%`
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto text-left space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Can I change plans anytime?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Do you offer refunds?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                We offer a 30-day money-back guarantee for all paid plans. No questions asked.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What payment methods do you accept?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                We accept all major credit/debit cards, UPI, and netbanking through Razorpay.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}