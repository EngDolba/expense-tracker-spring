import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { RangeDate } from "@/components/ui/range-date";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { withEnd, type DateRange } from "@/lib/date-range";
import { localDay, sinceFirstWorkout, trainingSummary, workoutDays } from "@/modules/fitness/lib/training-days";
import type { ExerciseProgress } from "@/modules/fitness/types";

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** How many workouts fell between two chosen dates, and on how many of those days. */
export function TrainingDays({ exercises }: { exercises: ExerciseProgress[] }) {
  const workouts = workoutDays(exercises);
  const today = localDay(new Date());
  const [chosen, setChosen] = useState<DateRange | null>(null);
  const range = chosen ?? sinceFirstWorkout(workouts, today);
  const summary = trainingSummary(workouts, range);
  const share = summary.totalDays ? Math.round((summary.trainedDays / summary.totalDays) * 100) : 0;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Training days"
        description="Pick any two dates: the workouts between them, both days included, and the days they fell on."
      />
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <RangeDate label="From" value={range.from} onApply={(from) => setChosen(withEnd(range, "from", from))} />
        <RangeDate label="To" value={range.to} onApply={(to) => setChosen(withEnd(range, "to", to))} />
      </div>
      <StatGrid className="mb-0 sm:grid-cols-3 xl:grid-cols-3">
        <StatCard label="Workouts" value={String(summary.workouts)} detail="Finished in this period" tone="yellow" />
        <StatCard
          label="Days trained"
          value={`${summary.trainedDays} of ${summary.totalDays}`}
          detail={plural(summary.totalDays - summary.trainedDays, "rest day")}
          tone="mint"
        />
        <StatCard label="Share of days" value={`${share}%`} detail={`${plural(summary.totalDays, "day")} in all`} tone="sky" />
      </StatGrid>
    </Card>
  );
}
