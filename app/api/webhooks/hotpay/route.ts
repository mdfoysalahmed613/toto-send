import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// HOT Pay webhook endpoint
// This receives payment notifications when a client pays an invoice
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Verify webhook secret
    const webhookSecret = process.env.HOTPAY_WEBHOOK_SECRET;
    const receivedSecret = request.headers.get("x-webhook-secret");

    if (webhookSecret && receivedSecret !== webhookSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Expected payload from HOT Pay webhook:
    // {
    //   "invoice_id": "uuid",      // From the memo field
    //   "tx_hash": "string",        // Transaction hash
    //   "sender": "sender.near",    // Sender wallet
    //   "amount": "10.00",          // Amount received
    //   "currency": "NEAR",         // Currency
    //   "status": "confirmed"       // Payment status
    // }

    const {
      invoice_id: invoiceId,
      tx_hash: txHash,
      sender,
      amount,
      currency,
      status: paymentStatus,
    } = body;

    if (!invoiceId) {
      return NextResponse.json(
        { error: "Missing invoice_id" },
        { status: 400 },
      );
    }

    // Use service role key for webhook operations (bypasses RLS)
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll() {
            // No-op for webhook
          },
        },
      },
    );

    // Verify invoice exists
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .select("*")
      .eq("id", invoiceId)
      .single();

    if (invoiceError || !invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    // Don't process already paid invoices
    if (invoice.status === "paid") {
      return NextResponse.json({ message: "Invoice already paid" });
    }

    // Record the payment
    const { error: paymentError } = await supabase.from("payments").insert({
      invoice_id: invoiceId,
      amount: amount || invoice.amount,
      currency: currency || invoice.currency,
      tx_hash: txHash || null,
      sender_wallet: sender || null,
      status: paymentStatus || "confirmed",
    });

    if (paymentError) {
      console.error("Payment insert error:", paymentError);
      return NextResponse.json(
        { error: "Failed to record payment" },
        { status: 500 },
      );
    }

    // Update invoice status to paid
    const { error: updateError } = await supabase
      .from("invoices")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
        payment_tx_hash: txHash || null,
      })
      .eq("id", invoiceId);

    if (updateError) {
      console.error("Invoice update error:", updateError);
      return NextResponse.json(
        { error: "Failed to update invoice" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, message: "Payment recorded" });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
