import { SupersetBlocks } from "@/components/fitness/superset-blocks";
import { SupersetCaption } from "@/components/fitness/superset-letter";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { DateCell, StackedCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { formatTarget } from "@/lib/fitness/targets";
import type { CompletedWorkout } from "@/lib/types/fitness";

/** Completed workouts, each set kept with the target that started its exercise. */
export function WorkoutHistory({ workouts }: { workouts: CompletedWorkout[] }) {
  return (
    <Card aria-labelledby="workout-history-heading" className="mt-6">
      <CardHeader
        headingId="workout-history-heading"
        title="Workout history"
        description="Each completed set is kept with the target that started the exercise."
      />
      {workouts.length ? (
        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>Completed</TableHeaderCell>
              <TableHeaderCell>Plan / session</TableHeaderCell>
              <TableHeaderCell>Exercises</TableHeaderCell>
              <TableHeaderCell numeric>Volume</TableHeaderCell>
              <TableHeaderCell>Logged sets</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {workouts.map((workout) => (
              <TableRow key={workout.id}>
                <DateCell>{new Date(workout.completedAt).toLocaleDateString()}</DateCell>
                <StackedCell title={workout.planDay.planName} detail={workout.planDay.name} />
                <TableCell className="font-mono">{workout.exercises.length}</TableCell>
                <TableCell numeric>{Math.round(workout.volume).toLocaleString()} kg</TableCell>
                <TableCell>
                  <Disclosure variant="inline" title="View sets" className="whitespace-nowrap">
                    <div data-testid="history-sets" className="grid grid-cols-1 min-w-56 gap-2 whitespace-normal">
                      <SupersetBlocks
                        items={workout.exercises}
                        frameClassName="grid gap-2 border-l-[3px] border-violet pl-2.5"
                        label={<SupersetCaption>Superset</SupersetCaption>}
                        renderItem={(entry, position) => (
                          <div key={entry.id} data-testid="history-exercise">
                            <strong className="block text-[12.5px] font-semibold">
                              {position.letter ? `${position.letter} · ` : ""}
                              {entry.exercise.name}
                              {entry.variationName ? ` · ${entry.variationName}` : ""}
                            </strong>
                            <span className="block text-[11.5px] text-ink-soft">
                              Target {formatTarget(entry.targetWeight, entry.targetReps)}
                            </span>
                            <p className="font-mono text-[11.5px] text-ink-soft">
                              {entry.sets.map((set) => `${set.weight} kg x ${set.reps}`).join(" · ")}
                            </p>
                          </div>
                        )}
                      />
                    </div>
                  </Disclosure>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>Completed workouts will appear here.</EmptyState>
      )}
    </Card>
  );
}
