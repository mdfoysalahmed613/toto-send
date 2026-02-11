import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Zap, FileText, Users, BarChart3, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Zap className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold">Toto Send</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-24 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Freelancer Payment
            <br />
            Management with{" "}
            <span className="text-primary">HOT Pay</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Generate crypto payment links, send invoices, and track payments.
            Built for freelancers who accept NEAR and HOT tokens.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start for Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/40 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
              Everything you need to get paid
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              A full freelancer payment management system powered by HOT Pay
            </p>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border bg-background p-6">
                <FileText className="h-8 w-8 text-primary" />
                <h3 className="mt-4 font-semibold">Invoice System</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Create invoices with auto-generated HOT Pay links. Track paid
                  and unpaid invoices in one place.
                </p>
              </div>

              <div className="rounded-lg border bg-background p-6">
                <Users className="h-8 w-8 text-primary" />
                <h3 className="mt-4 font-semibold">Client Management</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Manage multiple clients, their projects, and payment history
                  from a single dashboard.
                </p>
              </div>

              <div className="rounded-lg border bg-background p-6">
                <BarChart3 className="h-8 w-8 text-primary" />
                <h3 className="mt-4 font-semibold">Analytics Dashboard</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Track total earnings, pending payments, and monthly revenue
                  trends at a glance.
                </p>
              </div>

              <div className="rounded-lg border bg-background p-6">
                <Zap className="h-8 w-8 text-primary" />
                <h3 className="mt-4 font-semibold">HOT Pay Integration</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Accept NEAR, HOT, USDT, and USDC. Clients click a link and pay
                  directly from their wallet.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
              How it works
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg font-bold">
                  1
                </div>
                <h3 className="mt-4 font-semibold">Create an invoice</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add your client, set the amount, and a payment link is
                  generated automatically.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg font-bold">
                  2
                </div>
                <h3 className="mt-4 font-semibold">Share the link</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Send the invoice page or direct HOT Pay link to your client.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg font-bold">
                  3
                </div>
                <h3 className="mt-4 font-semibold">Get paid</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Client pays via HOT Pay. The invoice is marked as paid
                  automatically via webhook.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t bg-muted/40 py-16">
          <div className="mx-auto max-w-6xl px-4 text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to get paid in crypto?
            </h2>
            <p className="mt-3 text-muted-foreground">
              Set up your wallet, create your first invoice, and start accepting
              payments today.
            </p>
            <Button size="lg" className="mt-6" asChild>
              <Link href="/signup">
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
          Toto Send &mdash; Freelancer payment management powered by HOT Pay
        </div>
      </footer>
    </div>
  );
}
