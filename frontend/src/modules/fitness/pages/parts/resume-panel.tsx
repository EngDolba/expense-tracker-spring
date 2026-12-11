import { Play, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { RowAction } from "@/components/ui/row-action";
import { discardWorkoutAction } from "@/modules/fitness/actions";
import { fitnessPaths } from "@/modules/fitness/paths";
import type { ActiveWorkoutSummary } from "@/modules/fitness/types";

/** Workouts started but not finished, kept on the server for any device. */
export function ResumePanel({ activeWorkouts }: { activeWorkouts: ActiveWorkoutSummary[] }) {
  return (
    <Card aria-labelledby="resume-heading" className="mb-8 border-l-[6px]">
      <CardHeader
        headingId="resume-heading"
        title="Workout in progress"
        description="These sessions were started but not finished. They are stored on the server, so you can carry on from any device."
      />
      <ul>
        {activeWorkouts.map((active) => (
          <li
            key={active.id}
            data-testid="resume-row"
            className="flex flex-col gap-3 border-t border-line py-3.5 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <strong className="block font-bold">
                {active.planName} / {active.planDayName}
              </strong>
              <span className="mt-0.5 block text-[12.5px] text-ink-soft">
                Started {new Date(active.startedAt).toLocaleString()} · {active.completedSets} of {active.totalSets}{" "}
                sets logged
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link className={buttonStyles({ variant: "primary" })} to={fitnessPaths.workout(active.id)}>
                <Play size={16} />
                Resume
              </Link>
              <RowAction
                action={discardWorkoutAction}
                id={active.id}
                variant="secondary"
                label={`Discard ${active.planDayName}`}
              >
                <Trash2 size={15} />
              </RowAction>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
