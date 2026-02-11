"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateProjectAction,
  deleteProjectAction,
} from "@/lib/actions/projects";
import {
  createMilestoneAction,
  updateMilestoneAction,
  deleteMilestoneAction,
} from "@/lib/actions/milestones";
import type { Project, Milestone } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Trash2, Plus, CheckCircle, Circle, Clock } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export function ProjectDetail({
  project,
  milestones,
}: {
  project: Project;
  milestones: Milestone[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    completed: "secondary",
    on_hold: "outline",
    cancelled: "destructive",
  };

  const milestoneStatusIcons: Record<string, React.ReactNode> = {
    pending: <Circle className="h-4 w-4 text-muted-foreground" />,
    in_progress: <Clock className="h-4 w-4 text-yellow-500" />,
    completed: <CheckCircle className="h-4 w-4 text-green-500" />,
  };

  async function handleUpdateProject(formData: FormData) {
    setLoading(true);
    const result = await updateProjectAction(project.id, formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Project updated");
    }
    setLoading(false);
  }

  async function handleDeleteProject() {
    const result = await deleteProjectAction(project.id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Project deleted");
      router.push("/projects");
    }
  }

  async function handleCreateMilestone(formData: FormData) {
    formData.set("project_id", project.id);
    const result = await createMilestoneAction(formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Milestone created");
      setMilestoneDialogOpen(false);
      router.refresh();
    }
  }

  async function handleUpdateMilestoneStatus(milestone: Milestone, newStatus: string) {
    const formData = new FormData();
    formData.set("project_id", project.id);
    formData.set("name", milestone.name);
    formData.set("description", milestone.description || "");
    formData.set("amount", milestone.amount?.toString() || "");
    formData.set("status", newStatus);
    formData.set("due_date", milestone.due_date || "");

    const result = await updateMilestoneAction(milestone.id, formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Milestone updated");
      router.refresh();
    }
  }

  async function handleDeleteMilestone(id: string) {
    const result = await deleteMilestoneAction(id, project.id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Milestone deleted");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/projects">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {project.name}
              </h1>
              <Badge variant={statusColors[project.status]}>
                {project.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {project.client?.name || "Unknown client"}
              {project.budget && ` - Budget: ${Number(project.budget).toFixed(2)} NEAR`}
            </p>
          </div>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete project?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this project and all milestones.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteProject}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>Update project information</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={handleUpdateProject} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={project.name}
                  required
                />
              </div>
              <input type="hidden" name="client_id" value={project.client_id} />
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={project.description || ""}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={project.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget (NEAR)</Label>
                <Input
                  id="budget"
                  name="budget"
                  type="number"
                  step="0.01"
                  defaultValue={project.budget || ""}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Milestones</CardTitle>
                <CardDescription>
                  Track project progress with milestones
                </CardDescription>
              </div>
              <Dialog
                open={milestoneDialogOpen}
                onOpenChange={setMilestoneDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Milestone</DialogTitle>
                    <DialogDescription>
                      Create a new milestone for this project
                    </DialogDescription>
                  </DialogHeader>
                  <form action={handleCreateMilestone} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="ms-name">Name *</Label>
                      <Input
                        id="ms-name"
                        name="name"
                        placeholder="Design Mockups"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ms-description">Description</Label>
                      <Textarea
                        id="ms-description"
                        name="description"
                        placeholder="Description..."
                        rows={2}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="ms-amount">Amount (NEAR)</Label>
                        <Input
                          id="ms-amount"
                          name="amount"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ms-due_date">Due Date</Label>
                        <Input
                          id="ms-due_date"
                          name="due_date"
                          type="date"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit">Create Milestone</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {milestones.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No milestones yet. Add one to track progress.
              </p>
            ) : (
              <div className="space-y-3">
                {milestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="flex items-start gap-3 rounded-lg border p-3"
                  >
                    <button
                      onClick={() => {
                        const nextStatus =
                          milestone.status === "pending"
                            ? "in_progress"
                            : milestone.status === "in_progress"
                              ? "completed"
                              : "pending";
                        handleUpdateMilestoneStatus(milestone, nextStatus);
                      }}
                      className="mt-0.5"
                    >
                      {milestoneStatusIcons[milestone.status]}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-medium ${milestone.status === "completed" ? "line-through text-muted-foreground" : ""}`}
                      >
                        {milestone.name}
                      </p>
                      {milestone.description && (
                        <p className="text-xs text-muted-foreground">
                          {milestone.description}
                        </p>
                      )}
                      <div className="flex gap-2 mt-1">
                        {milestone.amount && (
                          <span className="text-xs text-muted-foreground">
                            {Number(milestone.amount).toFixed(2)} NEAR
                          </span>
                        )}
                        {milestone.due_date && (
                          <span className="text-xs text-muted-foreground">
                            Due: {new Date(milestone.due_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => handleDeleteMilestone(milestone.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
