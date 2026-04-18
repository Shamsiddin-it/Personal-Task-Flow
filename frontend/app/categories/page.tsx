import { Header } from "@/components/layout/header";
import { CategoriesClient } from "@/components/categories/categories-client";

export default function CategoriesPage() {
  return (
    <div className="space-y-8">
      <Header
        title="Categories"
        description="Manage the buckets that keep your tasks organized and visually distinct."
      />
      <CategoriesClient />
    </div>
  );
}
