import { Archive, Dumbbell, Layers, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FieldLabel, FormActions, FormGrid } from "@/components/ui/field";
import { IconTile } from "@/components/ui/icon-tile";
import { Input } from "@/components/ui/input";
import { RowAction } from "@/components/ui/row-action";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  archiveExerciseAction,
  archiveVariationAction,
  createExerciseAction,
  createVariationAction,
  updateExerciseAction,
  updateVariationAction,
} from "@/modules/fitness/actions";
import { formatTarget, REPS_BOUNDS, SET_COUNT_BOUNDS, WEIGHT_BOUNDS } from "@/modules/fitness/lib/targets";
import type { Exercise, Target, Variation } from "@/modules/fitness/types";

/** What a new exercise starts from until its first workout sets a target. */
const NEW_EXERCISE_TARGET: Target = { recommendedWeight: 0, recommendedReps: 10, recommendedSets: null };

/** Exercises and their variations, each carrying the target the next workout starts from. */
export function ExerciseLibrary({ exercises }: { exercises: Exercise[] }) {
  return (
    <Card id="exercise-library">
      <CardHeader
        title="Exercise library"
        description="Recommended weight, reps and sets become the starting target for every new workout."
        icon={
          <IconTile tone="yellow">
            <Dumbbell />
          </IconTile>
        }
      />
      <FormGrid action={createExerciseAction}>
        <Field label="Exercise name" span="wide">
          <Input name="name" placeholder="Barbell bench press" required />
        </Field>
        <Field label="Muscle group" span="wide">
          <Input name="muscleGroup" placeholder="Chest" />
        </Field>
        <TargetFields target={NEW_EXERCISE_TARGET} />
        <Field label="Exercise note" span="full">
          <Input name="note" placeholder="Optional setup cue" />
        </Field>
        <FormActions>
          <SubmitButton pendingText="Adding exercise...">
            <Plus size={16} />
            Add exercise
          </SubmitButton>
        </FormActions>
      </FormGrid>

      <div className="mt-6">
        {exercises.map((exercise) => (
          <ExerciseRow key={exercise.id} exercise={exercise} />
        ))}
        {!exercises.length ? <EmptyState>Add your working exercises here.</EmptyState> : null}
      </div>
    </Card>
  );
}

function ExerciseRow({ exercise }: { exercise: Exercise }) {
  return (
    <article data-testid="exercise-row" className="border-t-2 border-border py-4 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <strong className="block text-[15px] font-extrabold">{exercise.name}</strong>
          {exercise.muscleGroup ? (
            <Badge tone="sky" className="mt-1.5">
              {exercise.muscleGroup}
            </Badge>
          ) : null}
          {exercise.note ? <p className="mt-1.5 text-xs text-ink-soft">{exercise.note}</p> : null}
        </div>
        <div className="shrink-0 text-right">
          <FieldLabel>Next target</FieldLabel>
          <strong className="mt-1.5 block font-mono text-[15px] font-bold">
            {formatTarget(exercise.recommendedWeight, exercise.recommendedReps)}
          </strong>
        </div>
      </div>

      {exercise.variations.length ? (
        <ul data-testid="variation-summary" className="mt-3 grid grid-cols-1 gap-1.5">
          {exercise.variations.map((variation) => (
            <li
              key={variation.id}
              className="flex items-baseline justify-between gap-3 border-b border-dashed border-line pb-1.5"
            >
              <span className="text-xs text-ink-soft">{variation.name}</span>
              <strong className="font-mono text-xs font-semibold">
                {formatTarget(variation.recommendedWeight, variation.recommendedReps)}
                {variation.recommendedSets ? ` · ${variation.recommendedSets} sets` : ""}
              </strong>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-3 flex flex-col gap-2.5">
        <Disclosure variant="inline" title="Adjust target">
          <FormGrid action={updateExerciseAction}>
            <input type="hidden" name="id" value={exercise.id} />
            <Field label="Exercise name" span="wide">
              <Input name="name" defaultValue={exercise.name} required />
            </Field>
            <Field label="Muscle group" span="wide">
              <Input name="muscleGroup" defaultValue={exercise.muscleGroup} />
            </Field>
            <TargetFields target={exercise} />
            <Field label="Exercise note" span="full">
              <Input name="note" defaultValue={exercise.note} />
            </Field>
            <FormActions>
              <SubmitButton variant="secondary" pendingText="Saving...">
                Save target
              </SubmitButton>
            </FormActions>
          </FormGrid>
          <div className="mt-3 flex items-center gap-2 text-[12px] text-ink-soft">
            <RowAction
              action={archiveExerciseAction}
              id={exercise.id}
              variant="secondary"
              label={`Archive ${exercise.name}`}
            >
              <Archive size={15} />
            </RowAction>
            <span>Archive exercise</span>
          </div>
        </Disclosure>

        <Disclosure
          variant="inline"
          data-testid="variation-editor"
          icon={<Layers size={13} />}
          title={`Variations (${exercise.variations.length})`}
        >
          <p className="mb-3 text-xs text-ink-soft">
            Same movement, different angle — incline and flat chest press, for example. Each variation keeps its own
            next target and history, and the runner alternates them automatically.
          </p>

          {exercise.variations.map((variation) => (
            <VariationForm key={variation.id} variation={variation} />
          ))}

          <form action={createVariationAction} className="mt-3 flex items-end gap-2.5">
            <input type="hidden" name="exerciseId" value={exercise.id} />
            <Field label="New variation" span="auto" className="flex-1">
              <Input name="name" placeholder="Incline" required />
            </Field>
            <SubmitButton variant="secondary" pendingText="Adding...">
              <Plus size={15} />
              Add variation
            </SubmitButton>
          </form>
        </Disclosure>
      </div>
    </article>
  );
}

/** Next weight, reps and sets: the same three fields for an exercise and a variation. */
function TargetFields({ target }: { target: Target }) {
  return (
    <>
      <Field label="Next weight (kg)">
        <Input
          name="recommendedWeight"
          type="number"
          min={WEIGHT_BOUNDS.min}
          max={WEIGHT_BOUNDS.max}
          step="0.25"
          defaultValue={target.recommendedWeight}
          required
        />
      </Field>
      <Field label="Next reps">
        <Input
          name="recommendedReps"
          type="number"
          min={REPS_BOUNDS.min}
          max={REPS_BOUNDS.max}
          defaultValue={target.recommendedReps}
          required
        />
      </Field>
      <Field label="Next sets">
        <Input
          name="recommendedSets"
          type="number"
          min={SET_COUNT_BOUNDS.min}
          max={SET_COUNT_BOUNDS.max}
          defaultValue={target.recommendedSets ?? ""}
          placeholder="Plan default"
        />
      </Field>
    </>
  );
}

function VariationForm({ variation }: { variation: Variation }) {
  return (
    <FormGrid action={updateVariationAction} className="border-t border-line py-3">
      <input type="hidden" name="id" value={variation.id} />
      <Field label="Variation name" span="wide">
        <Input name="name" defaultValue={variation.name} required />
      </Field>
      <Field label="Variation note" span="wide">
        <Input name="note" defaultValue={variation.note} />
      </Field>
      <TargetFields target={variation} />
      <FormActions>
        <SubmitButton variant="secondary" pendingText="Saving...">
          Save {variation.name}
        </SubmitButton>
        <Button
          type="submit"
          variant="secondary"
          size="icon-sm"
          formAction={archiveVariationAction}
          aria-label={`Archive ${variation.name}`}
          title="Archive variation"
        >
          <Archive size={14} />
        </Button>
      </FormActions>
    </FormGrid>
  );
}
