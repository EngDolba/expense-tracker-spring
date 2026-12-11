import { Play } from "lucide-react";
import { Link } from "react-router";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { startWorkoutAction } from "@/modules/fitness/actions";
import { fitnessPaths } from "@/modules/fitness/paths";

/**
 * Starts a plan session, or resumes it when a workout for it is already in
 * progress, so a session never has two open workouts.
 */
export function SessionLaunch({
  planDayId,
  name,
  activeWorkoutId,
  variant = "primary",
  size = "md",
}: {
  planDayId: string;
  name: string;
  activeWorkoutId: string | undefined;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  if (activeWorkoutId) {
    return (
      <Link className={buttonStyles({ variant, size, className: "max-w-full" })} to={fitnessPaths.workout(activeWorkoutId)}>
        <Play size={16} />
        <span className="truncate">Resume {name}</span>
      </Link>
    );
  }
  return (
    <form action={startWorkoutAction} className="min-w-0 max-w-full">
      <input type="hidden" name="planDayId" value={planDayId} />
      <SubmitButton variant={variant} size={size} className="max-w-full" pendingText="Opening...">
        <Play size={16} />
        <span className="truncate">Start {name}</span>
      </SubmitButton>
    </form>
  );
}
