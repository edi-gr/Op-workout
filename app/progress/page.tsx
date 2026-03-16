import { ProgressDashboard } from "@/components/charts/progress-dashboard";

export default function ProgressPage() {
  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-24">
      <div>
        <h1 className="text-2xl font-black">Progress</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Track your gains over time</p>
      </div>
      <ProgressDashboard />
    </div>
  );
}
