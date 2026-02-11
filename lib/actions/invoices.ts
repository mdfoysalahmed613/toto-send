"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Invoice } from "@/lib/types";

export async function getInvoices(): Promise<Invoice[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, client:clients(*), project:projects(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, client:clients(*), project:projects(*)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function getInvoicePublic(id: string): Promise<Invoice | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, client:clients(name, email, company)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

function generateHotPayLink(
  walletAddress: string,
  amount: number,
  invoiceId: string,
): string {
  // HOT Pay payment link format
  // This generates a link that opens the HOT/NEAR wallet for payment
  const memo = encodeURIComponent(`Invoice:${invoiceId}`);
  return `https://h4n.app/${walletAddress}?amount=${amount}&memo=${memo}`;
}

export async function createInvoiceAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Get user's wallet address for HOT Pay link
  const { data: profile } = await supabase
    .from("profiles")
    .select("wallet_address")
    .eq("id", user.id)
    .single();

  // Generate invoice number
  const { data: countData } = await supabase
    .from("invoices")
    .select("id", { count: "exact" })
    .eq("user_id", user.id);

  const invoiceCount = (countData?.length || 0) + 1;
  const invoiceNumber = `INV-${String(invoiceCount).padStart(4, "0")}`;

  const amount = parseFloat(formData.get("amount") as string);
  const projectId = formData.get("project_id") as string;
  const dueDate = formData.get("due_date") as string;

  // Create the invoice first to get the ID
  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      user_id: user.id,
      client_id: formData.get("client_id") as string,
      project_id: projectId || null,
      invoice_number: invoiceNumber,
      amount,
      currency: (formData.get("currency") as string) || "NEAR",
      description: (formData.get("description") as string) || null,
      status: "pending",
      due_date: dueDate || null,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Generate payment link
  let paymentLink: string;
  if (profile?.wallet_address) {
    paymentLink = generateHotPayLink(
      profile.wallet_address,
      amount,
      invoice.id,
    );
  } else {
    // Fallback: use the app's pay page
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    paymentLink = `${appUrl}/pay/${invoice.id}`;
  }

  // Update invoice with payment link
  await supabase
    .from("invoices")
    .update({ payment_link: paymentLink })
    .eq("id", invoice.id);

  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  return { success: true, invoiceId: invoice.id };
}

export async function updateInvoiceStatusAction(id: string, status: string) {
  const supabase = await createClient();

  const updateData: Record<string, unknown> = { status };
  if (status === "paid") {
    updateData.paid_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("invoices")
    .update(updateData)
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteInvoiceAction(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("invoices").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  return { success: true };
}
