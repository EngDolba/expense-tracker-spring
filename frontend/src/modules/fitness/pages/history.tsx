import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { PageHeader } from "@/components/ui/page-header";
import { useTitle } from "@/lib/use-title";
import { WorkoutHistory } from "@/modules/fitness/pages/parts/workout-history";
import { useFitnessData } from "@/modules/fitness/queries";

export default function FitnessHistoryPage() {
  useTitle("History");
  const { data, loading, unavailable } = useFitnessData();
  if (loading) return <PageLoading />;

  return (
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Fitness"
        title="History"
        description="Completed workouts, newest first, with every set that was logged."
      />
      {unavailable ? <DatabaseNotice /> : null}
      <WorkoutHistory workouts={data.workouts} />
    </div>
  );
}
