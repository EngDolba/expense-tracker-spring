import { Card, CardHeader } from "@/components/ui/card";
import { useChartStyle } from "@/lib/chart-style";
import { cn } from "@/lib/utils";
import { inKg, movement } from "@/modules/fitness/lib/progress";
import type { ExerciseProgress } from "@/modules/fitness/types";

export const workoutCount = (count: number) => (count === 1 ? "1 workout" : `${count} workouts`);

/** "+2.5 kg (+4%)", "+3 reps", "no change". */
export function formatChange(exercise: ExerciseProgress) {
  const { metric, change, changeShare } = movement(exercise);
  if (change === 0) return "no change";
  const sign = change > 0 ? "+" : "−";
  const amount = `${sign}${Math.abs(change)} ${inKg(metric) ? "kg" : "reps"}`;
  return changeShare === null ? amount : `${amount} (${sign}${Math.round(Math.abs(changeShare) * 100)}%)`;
}

/** The headline values over time, the latest marked. */
function Sparkline({ values }: { values: number[] }) {
  const { color } = useChartStyle();
  const width = 96;
  const height = 28;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const x = (index: number) => (values.length === 1 ? width / 2 : 4 + (index * (width - 8)) / (values.length - 1));
  const y = (value: number) => height - 5 - ((value - min) / span) * (height - 10);
  const last = values.length - 1;
  return (
    <svg width={width} height={height} aria-hidden="true" className="shrink-0">
      <polyline
        points={values.map((value, index) => `${x(index)},${y(value)}`).join(" ")}
        fill="none"
        stroke={color["ink-soft"]}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={x(last)} cy={y(values[last])} r={4} fill={color["chart-1"]} stroke={color.surface} strokeWidth={2} />
    </svg>
  );
}

/** Every exercise with history, most recently trained first; picking one charts it. */
export function ProgressList({
  exercises,
  selectedId,
  onSelect,
}: {
  exercises: ExerciseProgress[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <Card>
      <CardHeader title="Every exercise" description="Top set, first workout to latest" />
      <ul className="grid gap-2">
        {exercises.map((exercise) => {
          const { metric, first, latest, values } = movement(exercise);
          const unit = inKg(metric) ? " kg" : " reps";
          return (
            <li key={exercise.id}>
              <button
                type="button"
                aria-pressed={exercise.id === selectedId}
                onClick={() => onSelect(exercise.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md border-2 px-3 py-2 text-left",
                  exercise.id === selectedId ? "border-border bg-yellow-soft" : "border-transparent hover:bg-surface-sunk",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold">{exercise.name}</span>
                  <span className="block truncate font-mono text-[11px] text-ink-soft">
                    {first}
                    {unit} → {latest}
                    {unit} · {formatChange(exercise)} · {workoutCount(values.length)}
                  </span>
                </span>
                <Sparkline values={values} />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
