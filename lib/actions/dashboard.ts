"use server";

import { createClient } from "@/lib/supabase/server";

export async function getDashboardStats() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [invoicesRes, clientsRes, projectsRes] = await Promise.all([
    supabase.from("invoices").select("*").eq("user_id", user.id),
    supabase
      .from("clients")
      .select("id", { count: "exact" })
      .eq("user_id", user.id),
    supabase
      .from("projects")
      .select("id", { count: "exact" })
      .eq("user_id", user.id),
  ]);

  const invoices = invoicesRes.data || [];
  const totalEarnings = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);

  const pendingAmount = invoices
    .filter((inv) => inv.status === "pending")
    .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);

  const paidInvoices = invoices.filter((inv) => inv.status === "paid").length;
  const pendingInvoices = invoices.filter(
    (inv) => inv.status === "pending",
  ).length;
  const overdueInvoices = invoices.filter(
    (inv) => inv.status === "overdue",
  ).length;

  // Monthly earnings for chart
  const monthlyEarnings: Record<string, number> = {};
  invoices
    .filter((inv) => inv.status === "paid" && inv.paid_at)
    .forEach((inv) => {
      const date = new Date(inv.paid_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthlyEarnings[key] =
        (monthlyEarnings[key] || 0) + parseFloat(inv.amount);
    });

  // Get last 6 months
  const chartData = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const monthName = date.toLocaleDateString("en-US", { month: "short" });
    chartData.push({
      month: monthName,
      earnings: monthlyEarnings[key] || 0,
    });
  }

  // Recent invoices
  const recentInvoices = invoices
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 5);

  // Fetch client details for recent invoices
  const clientIds = [...new Set(recentInvoices.map((inv) => inv.client_id))];
  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .in("id", clientIds.length > 0 ? clientIds : ["none"]);

  const clientMap = new Map((clients || []).map((c) => [c.id, c]));
  const recentWithClients = recentInvoices.map((inv) => ({
    ...inv,
    client: clientMap.get(inv.client_id),
  }));

  return {
    totalEarnings,
    pendingAmount,
    paidInvoices,
    pendingInvoices,
    overdueInvoices,
    totalClients: clientsRes.count || 0,
    totalProjects: projectsRes.count || 0,
    totalInvoices: invoices.length,
    chartData,
    recentInvoices: recentWithClients,
  };
}
