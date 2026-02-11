"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateInvoiceStatusAction,
  deleteInvoiceAction,
} from "@/lib/actions/invoices";
import type { Invoice } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  ArrowLeft,
  Trash2,
  Copy,
  ExternalLink,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export function InvoiceDetail({ invoice }: { invoice: Invoice }) {
  const router = useRouter();
  const [status, setStatus] = useState(invoice.status);

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    paid: "default",
    pending: "secondary",
    overdue: "destructive",
    cancelled: "outline",
  };

  async function handleStatusChange(newStatus: string) {
    setStatus(newStatus as Invoice["status"]);
    const result = await updateInvoiceStatusAction(invoice.id, newStatus);
    if (result?.error) {
      toast.error(result.error);
      setStatus(invoice.status);
    } else {
      toast.success(`Invoice marked as ${newStatus}`);
      router.refresh();
    }
  }

  async function handleDelete() {
    const result = await deleteInvoiceAction(invoice.id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Invoice deleted");
      router.push("/invoices");
    }
  }

  function copyPaymentLink() {
    if (invoice.payment_link) {
      navigator.clipboard.writeText(invoice.payment_link);
      toast.success("Payment link copied to clipboard");
    }
  }

  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const publicPayLink = `${appUrl}/pay/${invoice.id}`;

  function copyPublicLink() {
    navigator.clipboard.writeText(publicPayLink);
    toast.success("Public invoice link copied to clipboard");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/invoices">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {invoice.invoice_number}
              </h1>
              <Badge variant={statusColors[status]}>{status}</Badge>
            </div>
            <p className="text-muted-foreground">
              {invoice.client?.name || "Unknown client"}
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
              <AlertDialogTitle>Delete invoice?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this invoice.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Invoice Information</CardTitle>
            <CardDescription>Details of this invoice</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold">
                  {Number(invoice.amount).toFixed(2)} {invoice.currency}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Select value={status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-full mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-medium">{invoice.client?.name || "-"}</p>
            </div>

            {invoice.project && (
              <div>
                <p className="text-sm text-muted-foreground">Project</p>
                <Link
                  href={`/projects/${invoice.project.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {invoice.project.name}
                </Link>
              </div>
            )}

            {invoice.description && (
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p>{invoice.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p>{new Date(invoice.created_at).toLocaleDateString()}</p>
              </div>
              {invoice.due_date && (
                <div>
                  <p className="text-sm text-muted-foreground">Due Date</p>
                  <p>{new Date(invoice.due_date).toLocaleDateString()}</p>
                </div>
              )}
            </div>

            {invoice.paid_at && (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <p className="text-sm">
                  Paid on {new Date(invoice.paid_at).toLocaleDateString()}
                </p>
              </div>
            )}

            {invoice.payment_tx_hash && (
              <div>
                <p className="text-sm text-muted-foreground">
                  Transaction Hash
                </p>
                <p className="text-xs font-mono break-all">
                  {invoice.payment_tx_hash}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Links</CardTitle>
            <CardDescription>
              Share these links with your client for payment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Public Invoice Page</p>
              <p className="text-xs text-muted-foreground">
                Share this link so your client can view the invoice and pay
              </p>
              <div className="flex gap-2">
                <code className="flex-1 rounded bg-muted px-3 py-2 text-xs break-all">
                  {publicPayLink}
                </code>
                <Button variant="outline" size="icon" onClick={copyPublicLink}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" asChild>
                  <Link href={`/pay/${invoice.id}`} target="_blank">
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {invoice.payment_link && (
              <div className="space-y-2">
                <p className="text-sm font-medium">HOT Pay Direct Link</p>
                <p className="text-xs text-muted-foreground">
                  Direct payment link via HOT Pay
                </p>
                <div className="flex gap-2">
                  <code className="flex-1 rounded bg-muted px-3 py-2 text-xs break-all">
                    {invoice.payment_link}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyPaymentLink}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" asChild>
                    <a
                      href={invoice.payment_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
