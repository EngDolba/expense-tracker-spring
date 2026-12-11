import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { NewItemLink, PageHeader } from "@/components/ui/page-header";
import { useTitle } from "@/lib/use-title";
import { ExerciseLibrary } from "@/modules/fitness/pages/parts/exercise-library";
import { useFitnessData } from "@/modules/fitness/queries";

export default function FitnessExercisesPage() {
  useTitle("Exercises");
  const { data, loading, unavailable } = useFitnessData();
  if (loading) return <PageLoading />;

  return (
    <div lang="en" className="contents">
      <PageHeader
        eyebrow="Fitness"
        title="Exercises"
        description="Every exercise and its variations, each with the target its next workout starts from."
        actions={<NewItemLink href="#exercise-library">New exercise</NewItemLink>}
      />
      {unavailable ? <DatabaseNotice /> : null}
      <ExerciseLibrary exercises={data.exercises} />
    </div>
  );
}
