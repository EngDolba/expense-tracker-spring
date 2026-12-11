import { Layers } from "lucide-react";
import { ChoiceChip } from "@/components/ui/choice-chip";
import { FieldLabel } from "@/components/ui/field";
import type { ActiveExercise } from "@/modules/fitness/types";

/** Which variation of the movement this exercise is logged against today. */
export function VariationPicker({
  exercise,
  onChoose,
}: {
  exercise: ActiveExercise;
  onChoose: (variationId: string | null) => void;
}) {
  const selected = exercise.variations.find((variation) => variation.id === exercise.variationId);
  const options = [{ id: null, name: "Standard" }, ...exercise.variations];

  return (
    <div
      role="group"
      aria-label="Which variation are you doing?"
      className="mt-6 rounded-lg border-2 border-border bg-surface-sunk p-4"
    >
      <FieldLabel className="flex items-center gap-1.5">
        <Layers size={13} />
        Which variation are you doing?
      </FieldLabel>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {options.map((option) => (
          <ChoiceChip
            key={option.id ?? "standard"}
            selected={exercise.variationId === option.id}
            disabled={exercise.wrappedUp}
            onClick={() => onChoose(option.id)}
          >
            {option.name}
          </ChoiceChip>
        ))}
      </div>
      <p className="mt-3 text-[12px] text-ink-soft">
        {selected
          ? `${selected.name} is pre-selected because you did the other one last time. Its weight and reps are tracked separately.`
          : "No variation selected — this logs against the exercise itself."}
      </p>
    </div>
  );
}
