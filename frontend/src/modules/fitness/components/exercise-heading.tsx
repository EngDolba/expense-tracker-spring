import { Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FieldLabel } from "@/components/ui/field";
import type { RunnerState } from "@/modules/fitness/lib/runner";
import { supersetLetter } from "@/modules/fitness/lib/supersets";

/** The current exercise's name, muscle group and superset partners, beside the set counter. */
export function ExerciseHeading({ state }: { state: RunnerState }) {
  const { exercise, set, superset } = state;
  return (
    <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <FieldLabel>Current exercise</FieldLabel>
        <h2 data-testid="current-exercise" className="heading-display mt-2 text-[clamp(2rem,4.4vw,3.25rem)]">
          {exercise.name}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {exercise.muscleGroup ? <Badge tone="sky">{exercise.muscleGroup}</Badge> : null}
          {superset ? (
            <Badge tone="violet">
              <Link2 size={11} />
              Superset {supersetLetter(state.supersetLetterOffset)}
              {" · with "}
              {superset.members
                .filter((member) => member.id !== exercise.id)
                .map((member) => member.name)
                .join(" and ")}
            </Badge>
          ) : null}
        </div>
      </div>
      <div className="shrink-0 rounded-md border-2 border-border bg-yellow px-4 py-2.5 text-on-accent shadow-hard-sm">
        <FieldLabel className="block text-on-accent">{set ? "Set" : "Exercise"}</FieldLabel>
        <strong
          data-testid="current-set"
          className="mt-1 block font-mono text-2xl font-bold leading-none tracking-[-0.02em]"
        >
          {set ? `${set.setNumber} / ${exercise.sets.length}` : "Wrap up"}
        </strong>
      </div>
    </div>
  );
}
