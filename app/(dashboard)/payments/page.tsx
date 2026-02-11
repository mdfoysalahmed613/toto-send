import { getPayments } from "@/lib/actions/payments";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from "lucide-react";
import Link from "next/link";

export default async function PaymentsPage() {
  const payments = await getPayments();

  const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
    confirmed: "default",
    pending: "secondary",
    failed: "destructive",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
        <p className="text-muted-foreground">Payment history and transactions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Payment History
          </CardTitle>
          <CardDescription>
            {payments.length} payment{payments.length !== 1 ? "s" : ""} recorded
          </CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No payments yet</h3>
              <p className="text-sm text-muted-foreground">
                Payments will appear here when invoices are paid via HOT Pay.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Tx Hash</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      <Link
                        href={`/invoices/${payment.invoice_id}`}
                        className="font-medium hover:underline"
                      >
                        {payment.invoice?.invoice_number || payment.invoice_id}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium">
                      {Number(payment.amount).toFixed(2)} {payment.currency}
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {payment.sender_wallet
                        ? `${payment.sender_wallet.slice(0, 8)}...${payment.sender_wallet.slice(-4)}`
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusColors[payment.status]}>
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(payment.paid_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {payment.tx_hash
                        ? `${payment.tx_hash.slice(0, 8)}...`
                        : "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
