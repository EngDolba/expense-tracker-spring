import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { buttonStyles } from "@/components/ui/button";
import type { NextSession } from "@/modules/fitness/lib/overview";
import { SessionLaunch } from "@/modules/fitness/pages/parts/session-launch";
import { fitnessPaths } from "@/modules/fitness/paths";

/** The striped banner announcing the next session in the plan rotation. */
export function NextUp({
  session,
  activeWorkoutId,
}: {
  session: NextSession | undefined;
  activeWorkoutId: string | undefined;
}) {
  return (
    <section
      aria-labelledby="next-workout-heading"
      className="mb-8 flex flex-col gap-6 rounded-lg border-2 border-border bg-yellow bg-stripes p-6 text-on-accent shadow-hard-lg md:flex-row md:items-center md:justify-between max-sm:p-5"
    >
      <div className="min-w-0">
        <p className="font-mono text-[11px] font-semibold caps">Up next</p>
        <h2 id="next-workout-heading" className="heading-display mt-2 text-[clamp(1.7rem,3.4vw,2.6rem)]">
          {session ? `${session.planName} / ${session.name}` : "Build your first session"}
        </h2>
        <p className="mt-2 max-w-xl text-[14px] font-medium">
          {session
            ? `${session.exerciseCount} exercises are ready with each exercise's latest recommended target.`
            : "Add exercises, then place them into a session to begin guided workouts."}
        </p>
      </div>
      {session && session.exerciseCount ? (
        <SessionLaunch
          planDayId={session.id}
          name={session.name}
          activeWorkoutId={activeWorkoutId}
          variant="inverse"
          size="lg"
        />
      ) : (
        <Link className={buttonStyles({ variant: "inverse", size: "lg" })} to={fitnessPaths.plans}>
          Open plans
          <ArrowRight size={18} />
        </Link>
      )}
    </section>
  );
}
