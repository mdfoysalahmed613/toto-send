import { getClient } from "@/lib/actions/clients";
import { getProjectsByClient } from "@/lib/actions/projects";
import { notFound } from "next/navigation";
import { ClientDetail } from "@/components/client-detail";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [client, projects] = await Promise.all([
    getClient(id),
    getProjectsByClient(id),
  ]);

  if (!client) {
    notFound();
  }

  return <ClientDetail client={client} projects={projects} />;
}
