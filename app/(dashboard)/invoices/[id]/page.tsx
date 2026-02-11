import { getInvoice } from "@/lib/actions/invoices";
import { notFound } from "next/navigation";
import { InvoiceDetail } from "@/components/invoice-detail";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await getInvoice(id);

  if (!invoice) {
    notFound();
  }

  return <InvoiceDetail invoice={invoice} />;
}
