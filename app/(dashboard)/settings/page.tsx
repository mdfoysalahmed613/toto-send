import { getProfile } from "@/lib/actions/profile";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage() {
  const profile = await getProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and wallet settings
        </p>
      </div>
      <SettingsForm profile={profile} />
    </div>
  );
}
