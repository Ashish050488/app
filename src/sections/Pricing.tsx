import React from 'react';
import { Loader2, Check, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import apiClient from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

declare global {
  interface Window {
    Razorpay: any;
  }
}

// Define Plan Priorities
const PLAN_PRIORITY = {
  'free': 0,
  'hobby': 1,
  'pro': 2,
  'enterprise': 3
};

export function Pricing() {
  const { user, setUser } = useAuthStore();
  const [loadingPlan, setLoadingPlan] = React.useState<'hobby' | 'pro' | null>(null);

  const currentTier = user?.tier || 'free';
  const currentPriority = PLAN_PRIORITY[currentTier as keyof typeof PLAN_PRIORITY] || 0;

  const handlePayment = async (plan: 'hobby' | 'pro') => {
    try {
      setLoadingPlan(plan);
      const { data: order } = await apiClient.post('/billing/create-order', { plan });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, 
        amount: order.amount,
        currency: order.currency,
        name: "AgentForge", // Updated Name
        description: `Upgrade to ${plan} Plan`,
        order_id: order.id, 
        handler: async function (response: any) {
          try {
            await apiClient.post('/billing/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              plan: plan
            });
            toast.success("Upgrade Successful!");
            if (user) setUser({ ...user, tier: plan });
          } catch (err) {
            toast.error("Payment Verification Failed");
          } finally {
            setLoadingPlan(null);
          }
        },
        prefill: { name: user?.email, email: user?.email },
        theme: { color: "#0F172A" }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error("Payment initialization failed");
      setLoadingPlan(null);
    }
  };

  // If user is on Pro (Highest self-serve tier), show message
  if (currentTier === 'pro') {
    return (
      <div className="text-center py-12">
        <h3 className="text-2xl font-bold mb-2">You are on the Pro Plan</h3>
        <p className="text-muted-foreground">You have access to all features and maximum agents.</p>
        <p className="mt-4 text-sm">Need Enterprise? Contact support.</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto py-8">
      
      {/* HOBBY PLAN - Only show if current tier is 'free' */}
      {currentPriority < 1 && (
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Hobby</CardTitle>
            <CardDescription>Start building your first agent.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">₹499<span className="text-sm font-normal">/mo</span></div>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> 1 Active Agent</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> Standard CPU</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> Community Support</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              variant="outline"
              onClick={() => handlePayment('hobby')}
              disabled={loadingPlan !== null}
            >
              {loadingPlan === 'hobby' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Upgrade to Hobby
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* PRO PLAN - Always show unless already on Pro */}
      {currentPriority < 2 && (
        <Card className="border-2 border-primary relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full font-bold">
            RECOMMENDED
          </div>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>For serious automation.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">₹999<span className="text-sm font-normal">/mo</span></div>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> 5 Active Agents</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> Priority CPU</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> Priority Support</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-green-500"/> Persistent Storage</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              onClick={() => handlePayment('pro')}
              disabled={loadingPlan !== null}
            >
              {loadingPlan === 'pro' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Upgrade to Pro
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}