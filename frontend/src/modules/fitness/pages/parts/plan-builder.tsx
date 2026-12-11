import { Archive, Plus } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Checkbox, Input, NativeSelect } from "@/components/ui/input";
import { RowAction } from "@/components/ui/row-action";
import { SubmitButton } from "@/components/ui/submit-button";
import { addPlanExerciseAction, archivePlanAction, createPlanAction, createPlanDayAction } from "@/modules/fitness/actions";
import { PlanExerciseRow } from "@/modules/fitness/components/plan-exercise-row";
import { SupersetBlocks } from "@/modules/fitness/components/superset-blocks";
import { SupersetCaption } from "@/modules/fitness/components/superset-letter";
import { SET_COUNT_BOUNDS } from "@/modules/fitness/lib/targets";
import { SessionLaunch } from "@/modules/fitness/pages/parts/session-launch";
import type { Exercise, Plan, PlanDay } from "@/modules/fitness/types";

/** Plans hold sessions; sessions hold exercises in order, some paired as supersets. */
export function PlanBuilder({
  plans,
  exercises,
  activeWorkoutFor,
}: {
  plans: Plan[];
  exercises: Exercise[];
  activeWorkoutFor: (planDayId: string) => string | undefined;
}) {
  return (
    <Card id="plan-builder">
      <CardHeader
        title="Plan builder"
        description="Plans hold the order and working-set count. The next weight and reps live on each exercise."
      />
      <FormGrid action={createPlanAction}>
        <Field label="Plan name" span="wide">
          <Input name="name" placeholder="Strength A" required />
        </Field>
        <Field label="Plan note" span="wide">
          <Input name="description" placeholder="Optional focus or schedule" />
        </Field>
        <FormActions>
          <SubmitButton pendingText="Creating plan...">
            <Plus size={16} />
            Create plan
          </SubmitButton>
        </FormActions>
      </FormGrid>

      <div className="mt-6 grid grid-cols-1 gap-5">
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} exercises={exercises} activeWorkoutFor={activeWorkoutFor} />
        ))}
        {!plans.length ? <EmptyState>Create a reusable plan, then add its sessions.</EmptyState> : null}
      </div>
    </Card>
  );
}

function PlanCard({
  plan,
  exercises,
  activeWorkoutFor,
}: {
  plan: Plan;
  exercises: Exercise[];
  activeWorkoutFor: (planDayId: string) => string | undefined;
}) {
  return (
    <Card variant="flat" asChild className="p-4 max-sm:p-3.5">
      <article data-testid="plan-card">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold tracking-[-0.015em]">{plan.name}</h3>
            {plan.description ? <p className="mt-0.5 text-[12.5px] text-ink-soft">{plan.description}</p> : null}
          </div>
          <RowAction action={archivePlanAction} id={plan.id} variant="secondary" label={`Archive ${plan.name}`}>
            <Archive size={15} />
          </RowAction>
        </div>

        <form action={createPlanDayAction} className="mt-4 flex items-end gap-2.5">
          <input type="hidden" name="planId" value={plan.id} />
          <Field label="Session name" span="auto" className="flex-1">
            <Input name="name" placeholder="Day 1 - Upper" required />
          </Field>
          <SubmitButton variant="secondary" pendingText="Adding...">
            <Plus size={15} />
            Add session
          </SubmitButton>
        </form>

        <div className="mt-4 grid grid-cols-1 gap-4">
          {plan.days.map((day) => (
            <SessionBlock key={day.id} day={day} exercises={exercises} activeWorkoutId={activeWorkoutFor(day.id)} />
          ))}
          {!plan.days.length ? <EmptyState className="min-h-24">Add a session to this plan.</EmptyState> : null}
        </div>
      </article>
    </Card>
  );
}

function SessionBlock({
  day,
  exercises,
  activeWorkoutId,
}: {
  day: PlanDay;
  exercises: Exercise[];
  activeWorkoutId: string | undefined;
}) {
  return (
    <section data-testid="plan-session" className="rounded-md border-2 border-border bg-surface-sunk p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-extrabold">{day.name}</h4>
          <span className="font-mono text-[11px] text-ink-soft">{day.planExercises.length} exercises</span>
        </div>
        {day.planExercises.length ? (
          <SessionLaunch
            planDayId={day.id}
            name={day.name}
            activeWorkoutId={activeWorkoutId}
            variant="secondary"
            size="sm"
          />
        ) : null}
      </div>

      <div className="mt-2">
        <SupersetBlocks
          items={day.planExercises}
          frameClassName="my-2 rounded-md border-2 border-dashed border-border bg-violet-soft px-3 pt-2.5"
          label={<SupersetCaption>Superset · alternate sets, rest after each round</SupersetCaption>}
          renderItem={(entry, position) => (
            <PlanExerciseRow
              key={entry.id}
              entry={entry}
              letter={position.letter}
              canPair={position.index > 0}
              paired={position.pairedWithPrevious}
            />
          )}
        />
      </div>

      {/* The container is the wrapper: a container query cannot ask about its own element. */}
      <div className="@container mt-3 border-t border-line pt-3">
        <form
          action={addPlanExerciseAction}
          className="grid items-end gap-2.5 @lg:grid-cols-[minmax(0,1.3fr)_96px_minmax(0,1fr)_auto]"
        >
          <input type="hidden" name="planDayId" value={day.id} />
          <Field label="Exercise to add" span="auto">
            <NativeSelect name="exerciseId" defaultValue="" required>
              <option value="" disabled>
                Choose exercise
              </option>
              {exercises.map((exercise) => (
                <option value={exercise.id} key={exercise.id}>
                  {exercise.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Working sets" span="auto">
            <Input
              name="setCount"
              type="number"
              min={SET_COUNT_BOUNDS.min}
              max={SET_COUNT_BOUNDS.max}
              defaultValue="3"
              required
            />
          </Field>
          <Field label="Session note" span="auto">
            <Input name="note" placeholder="Optional cue" />
          </Field>
          <SubmitButton variant="secondary" pendingText="Adding...">
            <Plus size={15} />
            Add to session
          </SubmitButton>
          {day.planExercises.length ? (
            <label className="col-span-full flex items-center gap-2.5 text-[12.5px] font-medium text-ink-soft">
              <Checkbox name="supersetWithPrevious" value="1" />
              <span>Superset with the exercise above</span>
            </label>
          ) : null}
        </form>
      </div>
    </section>
  );
}
