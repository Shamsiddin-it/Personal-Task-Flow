import { Header } from "@/components/layout/header";
import { TasksClient } from "@/components/tasks/tasks-client";

export default function TasksPage() {
  return (
    <div className="space-y-8">
      <Header
        title="Tasks"
        description="Search, filter, and update your work in one focused place with quick actions for the flow state moments."
      />
      <TasksClient />
    </div>
  );
}
