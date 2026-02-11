"use client";

import { useState } from "react";
import { updateProfileAction } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const result = await updateProfileAction(formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Settings saved");
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your personal information</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                name="full_name"
                defaultValue={profile?.full_name || ""}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business_name">Business Name</Label>
              <Input
                id="business_name"
                name="business_name"
                defaultValue={profile?.business_name || ""}
                placeholder="My Freelance Business"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={profile?.email || ""}
                disabled
                className="text-muted-foreground"
              />
              <p className="text-xs text-muted-foreground">
                Email cannot be changed here
              </p>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>HOT Pay Wallet</CardTitle>
          <CardDescription>
            Configure your NEAR/HOT wallet address for receiving payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <input type="hidden" name="full_name" value={profile?.full_name || ""} />
            <input type="hidden" name="business_name" value={profile?.business_name || ""} />
            <div className="space-y-2">
              <Label htmlFor="wallet_address">Wallet Address</Label>
              <Input
                id="wallet_address"
                name="wallet_address"
                defaultValue={profile?.wallet_address || ""}
                placeholder="yourname.near"
              />
              <p className="text-xs text-muted-foreground">
                Your NEAR wallet address (e.g., yourname.near). This will be
                used to generate HOT Pay payment links for your invoices.
              </p>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Wallet"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
