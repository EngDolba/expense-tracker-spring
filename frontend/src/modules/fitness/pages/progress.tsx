import { useSearchParams } from "react-router";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageColumns } from "@/components/ui/layout";
import { PageHeader } from "@/components/ui/page-header";
import { useTitle } from "@/lib/use-title";
import { latestFirst } from "@/modules/fitness/lib/progress";
import { ProgressChart } from "@/modules/fitness/pages/parts/progress-chart";
import { ProgressList } from "@/modules/fitness/pages/parts/progress-list";
import { TrainingDays } from "@/modules/fitness/pages/parts/training-days";
import { useProgress } from "@/modules/fitness/queries";

/** How each exercise has moved, workout by workout. The chosen exercise is in the address (?exercise=). */
export default function FitnessProgressPage() {
  useTitle("Progress");
  const { data, loading, unavailable } = useProgress();
  const [params, setParams] = useSearchParams();
  if (loading) return <PageLoading />;

  const exercises = latestFirst(data);
  const selected = exercises.find((exercise) => exercise.id === params.get("exercise")) ?? exercises[0];

  return (
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Fitness"
        title="Progress"
        description="How often you trained, and how each exercise has moved from its first logged workout to its latest."
      />
      {unavailable ? <DatabaseNotice /> : null}
      <TrainingDays exercises={data} />
      {selected ? (
        <PageColumns>
          <ProgressChart key={selected.id} exercise={selected} />
          <ProgressList
            exercises={exercises}
            selectedId={selected.id}
            onSelect={(id) => {
              setParams({ exercise: id }, { replace: true });
              document.getElementById("progress-chart")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }}
          />
        </PageColumns>
      ) : (
        <Card>
          <EmptyState>Finish a workout and each exercise you logged gets its own progress line here.</EmptyState>
        </Card>
      )}
    </div>
  );
}
