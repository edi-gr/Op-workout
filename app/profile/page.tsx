import { ProfileDashboard } from "@/components/profile/profile-dashboard";

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-24">
      <div>
        <h1 className="text-2xl font-black">Profile</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Your fitness stats</p>
      </div>
      <ProfileDashboard />
    </div>
  );
}
