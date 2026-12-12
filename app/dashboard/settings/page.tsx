import { requireAuth } from "@/lib/rbac";
import SettingsPageClient from "./settings-client";

export default async function SettingsPage() {
  await requireAuth("settings");
  return <SettingsPageClient />;
}
