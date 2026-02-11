import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Clock, Zap, ExternalLink } from "lucide-react";

export default async function PublicPayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: invoice, error } = await supabase
    .from("invoices")
    .select("*, client:clients(name, email, company)")
    .eq("id", id)
    .single();

  if (error || !invoice) {
    notFound();
  }

  // Get the freelancer's profile for business info
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, business_name, wallet_address")
    .eq("id", invoice.user_id)
    .single();

  const isPaid = invoice.status === "paid";

  const statusConfig = {
    paid: { color: "default" as const, icon: CheckCircle, label: "Paid" },
    pending: { color: "secondary" as const, icon: Clock, label: "Pending" },
    overdue: { color: "destructive" as const, icon: Clock, label: "Overdue" },
    cancelled: { color: "outline" as const, icon: Clock, label: "Cancelled" },
  };

  const currentStatus = statusConfig[invoice.status as keyof typeof statusConfig] || statusConfig.pending;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Toto Send</h1>
          </div>
          <p className="text-sm text-muted-foreground">Secure crypto payments</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  Invoice {invoice.invoice_number}
                </CardTitle>
                <CardDescription>
                  From {profile?.business_name || profile?.full_name || "Freelancer"}
                </CardDescription>
              </div>
              <Badge variant={currentStatus.color}>
                <currentStatus.icon className="mr-1 h-3 w-3" />
                {currentStatus.label}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">Amount Due</p>
              <p className="text-4xl font-bold mt-1">
                {Number(invoice.amount).toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground">
                {invoice.currency}
              </p>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Bill to</span>
                <span className="text-sm font-medium">
                  {invoice.client?.name || "Client"}
                </span>
              </div>
              {invoice.client?.company && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Company</span>
                  <span className="text-sm">{invoice.client.company}</span>
                </div>
              )}
              {invoice.description && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Description
                  </span>
                  <span className="text-sm text-right max-w-[60%]">
                    {invoice.description}
                  </span>
                </div>
              )}
              {invoice.due_date && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Due Date</span>
                  <span className="text-sm">
                    {new Date(invoice.due_date).toLocaleDateString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Issued</span>
                <span className="text-sm">
                  {new Date(invoice.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            {isPaid ? (
              <div className="w-full text-center py-3 rounded-lg bg-green-500/10 text-green-600">
                <CheckCircle className="h-5 w-5 mx-auto mb-1" />
                <p className="text-sm font-medium">This invoice has been paid</p>
                {invoice.paid_at && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Paid on {new Date(invoice.paid_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            ) : (
              <>
                {invoice.payment_link && (
                  <Button className="w-full" size="lg" asChild>
                    <a
                      href={invoice.payment_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Zap className="mr-2 h-4 w-4" />
                      Pay with HOT Pay
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                {profile?.wallet_address && (
                  <div className="w-full text-center">
                    <p className="text-xs text-muted-foreground">
                      Or send {Number(invoice.amount).toFixed(2)} {invoice.currency} to:
                    </p>
                    <code className="text-xs font-mono bg-muted px-2 py-1 rounded mt-1 inline-block">
                      {profile.wallet_address}
                    </code>
                  </div>
                )}
              </>
            )}
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Powered by Toto Send &middot; Secure crypto payments with HOT Pay
        </p>
      </div>
    </div>
  );
}
