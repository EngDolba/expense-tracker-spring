import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { PageColumns } from "@/components/ui/layout";
import { NewItemLink, PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useFitnessPage } from "@/lib/queries";
import { useTitle } from "@/lib/use-title";
import { ExerciseLibrary } from "@/pages/fitness/exercise-library";
import { NextUp } from "@/pages/fitness/next-up";
import { PlanBuilder } from "@/pages/fitness/plan-builder";
import { ResumePanel } from "@/pages/fitness/resume-panel";
import { WorkoutHistory } from "@/pages/fitness/workout-history";

export default function FitnessPage() {
  useTitle("Fitness");
  const { data, loading, unavailable } = useFitnessPage();
  if (loading) return <PageLoading />;

  const nextSession = data.plans
    .flatMap((plan) =>
      plan.days.map((day) => ({
        id: day.id,
        name: day.name,
        planName: plan.name,
        exerciseCount: day.planExercises.length,
      })),
    )
    .find((day) => day.id === data.nextPlanDayId);
  const activeWorkoutFor = (planDayId: string) =>
    data.activeWorkouts.find((active) => active.planDayId === planDayId)?.id;
  const sessionCount = data.plans.reduce((sum, plan) => sum + plan.days.length, 0);
  const totalVolume = data.workouts.reduce((sum, workout) => sum + workout.volume, 0);

  return (
    // The training log is written in English whatever the app's language.
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Training log"
        title="Fitness"
        description="Reusable training plans, live set targets, and a record of every completed set."
        actions={<NewItemLink href="#exercise-library">New exercise</NewItemLink>}
      />
      {unavailable ? <DatabaseNotice /> : null}

      <StatGrid>
        <StatCard label="Exercises" value={String(data.exercises.length)} detail="Active library" tone="yellow" />
        <StatCard label="Plan sessions" value={String(sessionCount)} detail="Across active plans" tone="sky" />
        <StatCard
          label="Workouts completed"
          value={String(data.workouts.length)}
          detail="Latest 50 sessions"
          tone="violet"
        />
        <StatCard
          label="Logged volume"
          value={`${Math.round(totalVolume).toLocaleString()} kg`}
          detail="From recorded working sets"
          tone="coral"
        />
      </StatGrid>

      {data.activeWorkouts.length ? <ResumePanel activeWorkouts={data.activeWorkouts} /> : null}
      <NextUp session={nextSession} activeWorkoutId={nextSession ? activeWorkoutFor(nextSession.id) : undefined} />

      <PageColumns>
        <PlanBuilder plans={data.plans} exercises={data.exercises} activeWorkoutFor={activeWorkoutFor} />
        <ExerciseLibrary exercises={data.exercises} />
      </PageColumns>

      <WorkoutHistory workouts={data.workouts} />
    </div>
  );
}
