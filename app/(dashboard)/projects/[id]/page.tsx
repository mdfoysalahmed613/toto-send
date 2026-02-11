import { getProject } from "@/lib/actions/projects";
import { getMilestones } from "@/lib/actions/milestones";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/project-detail";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, milestones] = await Promise.all([
    getProject(id),
    getMilestones(id),
  ]);

  if (!project) {
    notFound();
  }

  return <ProjectDetail project={project} milestones={milestones} />;
}
