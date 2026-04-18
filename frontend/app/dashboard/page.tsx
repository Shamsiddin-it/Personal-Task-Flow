import { Header } from "@/components/layout/header";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <Header
        title="Dashboard"
        description="See what matters today, what is building up this week, and where your energy is going across categories."
      />
      <DashboardClient />
    </div>
  );
}
