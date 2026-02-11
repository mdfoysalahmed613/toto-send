"use server";

import { createClient } from "@/lib/supabase/server";
import type { Payment } from "@/lib/types";

export async function getPayments(): Promise<Payment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("*, invoice:invoices(id, invoice_number, status)")
    .order("paid_at", { ascending: false });

  if (error) throw error;
  return data || [];
}
