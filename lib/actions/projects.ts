"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Project } from "@/lib/types";

export async function getProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*, client:clients(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getProject(id: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*, client:clients(*)")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function getProjectsByClient(
  clientId: string,
): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*, client:clients(*)")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createProjectAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const budget = formData.get("budget") as string;

  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    client_id: formData.get("client_id") as string,
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    status: "active",
    budget: budget ? parseFloat(budget) : null,
  });

  if (error) return { error: error.message };

  revalidatePath("/projects");
  return { success: true };
}

export async function updateProjectAction(id: string, formData: FormData) {
  const supabase = await createClient();

  const budget = formData.get("budget") as string;

  const { error } = await supabase
    .from("projects")
    .update({
      client_id: formData.get("client_id") as string,
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      status: formData.get("status") as string,
      budget: budget ? parseFloat(budget) : null,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return { success: true };
}

export async function deleteProjectAction(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/projects");
  return { success: true };
}
