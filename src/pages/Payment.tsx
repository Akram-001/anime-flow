import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowLeft, Crown } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

const plans: Record<string, { label: string; price: string; duration: string }> = {
  monthly: { label: "1 Month", price: "$4.99", duration: "30 days" },
  sixMonths: { label: "6 Months", price: "$24.99", duration: "180 days" },
  yearly: { label: "12 Months", price: "$44.99", duration: "365 days" },
};

const Payment = () => {
  const [searchParams] = useSearchParams();
  const planKey = searchParams.get("plan") || "monthly";
  const selectedPlan = plans[planKey] || plans.monthly;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card className="glass border-primary/20 p-6 md:p-8 text-center">
            <Crown className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold gradient-text">VIP Checkout</h1>
            <p className="text-muted-foreground mt-2">Selected plan: {selectedPlan.label} · {selectedPlan.price}</p>

            <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-4 my-6 text-left">
              <div className="flex items-center gap-2 font-semibold mb-2">
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                Real payments are not enabled yet
              </div>
              <p className="text-sm text-muted-foreground">
                No payment provider is connected yet. We will not ask for your card number or CVC, show a fake success message, or activate VIP before a real payment is confirmed.
              </p>
            </div>

            <div className="text-sm text-muted-foreground mb-6">
              Plan duration: {selectedPlan.duration}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="outline">
                <Link to="/vip"><ArrowLeft className="w-4 h-4 mr-2" /> Back to VIP plans</Link>
              </Button>
              <Button asChild>
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Payment;
