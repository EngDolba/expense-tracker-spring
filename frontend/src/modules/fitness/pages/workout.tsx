import { ArrowLeft, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { DatabaseNotice, NotFoundPage, PageLoading } from "@/components/layout/page-states";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { useTitle } from "@/lib/use-title";
import { discardWorkoutAction } from "@/modules/fitness/actions";
import { WorkoutRunner } from "@/modules/fitness/components/workout-runner";
import { fitnessPaths } from "@/modules/fitness/paths";
import { useActiveWorkout } from "@/modules/fitness/queries";

export default function ActiveWorkoutPage() {
  useTitle("Guided workout");
  const { id = "" } = useParams();
  const { data: workout, loading, notFound } = useActiveWorkout(id);
  if (loading) return <PageLoading />;
  if (!workout) return notFound ? <NotFoundPage /> : <DatabaseNotice />;

  return (
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Guided workout"
        title={workout.planDayName}
        description={`Started ${new Date(workout.startedAt).toLocaleString()}. Every set is saved as you log it, so you can close this and pick up where you left off on any device.`}
        actions={
          <>
            <form action={discardWorkoutAction}>
              <input type="hidden" name="id" value={workout.id} />
              <SubmitButton variant="secondary" pendingText="Discarding...">
                <Trash2 size={16} />
                Discard workout
              </SubmitButton>
            </form>
            <Link className={buttonStyles({ variant: "secondary" })} to={fitnessPaths.home}>
              <ArrowLeft size={16} />
              Fitness
            </Link>
          </>
        }
      />
      <WorkoutRunner key={workout.id} workout={workout} />
    </div>
  );
}
