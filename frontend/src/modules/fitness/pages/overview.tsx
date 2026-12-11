import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useTitle } from "@/lib/use-title";
import { activeWorkoutFor, nextSession, trainingTotals } from "@/modules/fitness/lib/overview";
import { NextUp } from "@/modules/fitness/pages/parts/next-up";
import { ResumePanel } from "@/modules/fitness/pages/parts/resume-panel";
import { SectionLinks } from "@/modules/fitness/pages/parts/section-links";
import { useFitnessData } from "@/modules/fitness/queries";

/** The fitness home: what to train next, anything left unfinished, and the totals. */
export default function FitnessOverviewPage() {
  useTitle("Fitness");
  const { data, loading, unavailable } = useFitnessData();
  if (loading) return <PageLoading />;

  const next = nextSession(data);
  const totals = trainingTotals(data);

  return (
    // The training log is written in English whatever the app's language.
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Training log"
        title="Fitness"
        description="Your next session, any workout still in progress, and what you have logged so far."
      />
      {unavailable ? <DatabaseNotice /> : null}

      <StatGrid>
        <StatCard label="Exercises" value={String(totals.exercises)} detail="Active library" tone="yellow" />
        <StatCard label="Plan sessions" value={String(totals.sessions)} detail="Across active plans" tone="sky" />
        <StatCard label="Workouts completed" value={String(totals.workouts)} detail="Latest 50 sessions" tone="violet" />
        <StatCard
          label="Logged volume"
          value={`${Math.round(totals.volume).toLocaleString()} kg`}
          detail="From recorded working sets"
          tone="coral"
        />
      </StatGrid>

      {data.activeWorkouts.length ? <ResumePanel activeWorkouts={data.activeWorkouts} /> : null}
      <NextUp session={next} activeWorkoutId={next ? activeWorkoutFor(data, next.id) : undefined} />
      <SectionLinks />
    </div>
  );
}
