import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { NewItemLink, PageHeader } from "@/components/ui/page-header";
import { useTitle } from "@/lib/use-title";
import { activeWorkoutFor } from "@/modules/fitness/lib/overview";
import { PlanBuilder } from "@/modules/fitness/pages/parts/plan-builder";
import { useFitnessData } from "@/modules/fitness/queries";

export default function FitnessPlansPage() {
  useTitle("Plans");
  const { data, loading, unavailable } = useFitnessData();
  if (loading) return <PageLoading />;

  return (
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Fitness"
        title="Plans"
        description="Reusable plans and their sessions: which exercises, in what order, and which are paired as supersets."
        actions={<NewItemLink href="#plan-builder">New plan</NewItemLink>}
      />
      {unavailable ? <DatabaseNotice /> : null}
      <PlanBuilder
        plans={data.plans}
        exercises={data.exercises}
        activeWorkoutFor={(planDayId) => activeWorkoutFor(data, planDayId)}
      />
    </div>
  );
}
