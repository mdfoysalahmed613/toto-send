"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Milestone } from "@/lib/types";

export async function getMilestones(projectId: string): Promise<Milestone[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("milestones")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createMilestoneAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const projectId = formData.get("project_id") as string;
  const amount = formData.get("amount") as string;
  const dueDate = formData.get("due_date") as string;

  const { error } = await supabase.from("milestones").insert({
    project_id: projectId,
    user_id: user.id,
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    amount: amount ? parseFloat(amount) : null,
    status: "pending",
    due_date: dueDate || null,
  });

  if (error) return { error: error.message };

  revalidatePath(`/projects/${projectId}`);
  return { success: true };
}

export async function updateMilestoneAction(id: string, formData: FormData) {
  const supabase = await createClient();

  const projectId = formData.get("project_id") as string;
  const amount = formData.get("amount") as string;
  const dueDate = formData.get("due_date") as string;

  const { error } = await supabase
    .from("milestones")
    .update({
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      amount: amount ? parseFloat(amount) : null,
      status: formData.get("status") as string,
      due_date: dueDate || null,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath(`/projects/${projectId}`);
  return { success: true };
}

export async function deleteMilestoneAction(id: string, projectId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("milestones").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath(`/projects/${projectId}`);
  return { success: true };
}
