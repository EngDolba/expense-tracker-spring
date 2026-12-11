import { Activity, ChartLine, ClipboardList, Dumbbell, History, LayoutDashboard, Plus } from "lucide-react";
import type { AppModule } from "@/app-module";
import FitnessExercisesPage from "@/modules/fitness/pages/exercises";
import FitnessHistoryPage from "@/modules/fitness/pages/history";
import FitnessOverviewPage from "@/modules/fitness/pages/overview";
import FitnessPlansPage from "@/modules/fitness/pages/plans";
import FitnessProgressPage from "@/modules/fitness/pages/progress";
import ActiveWorkoutPage from "@/modules/fitness/pages/workout";
import { fitnessPaths } from "@/modules/fitness/paths";

/**
 * Training plans, the exercise library and the guided workout runner. Its
 * screens are written in English whatever the app's language; only the
 * navigation follows the language setting.
 */
export const fitnessModule: AppModule = {
  id: "fitness",
  basePath: fitnessPaths.home,
  name: { ka: "ფიტნესი", en: "Fitness" },
  description: {
    ka: "სავარჯიშო გეგმები, სავარჯიშოების ბიბლიოთეკა და მართული ვარჯიში, რომელიც ყოველ სეტს იწერს.",
    en: "Training plans, an exercise library and a guided workout runner that logs every set.",
  },
  icon: Activity,
  tone: "coral",
  nav: [
    { path: fitnessPaths.home, label: { ka: "მიმოხილვა", en: "Overview" }, icon: LayoutDashboard, tone: "yellow" },
    { path: fitnessPaths.plans, label: { ka: "გეგმები", en: "Plans" }, icon: ClipboardList, tone: "sky" },
    { path: fitnessPaths.exercises, label: { ka: "სავარჯიშოები", en: "Exercises" }, icon: Dumbbell, tone: "coral" },
    { path: fitnessPaths.history, label: { ka: "ისტორია", en: "History" }, icon: History, tone: "violet" },
    { path: fitnessPaths.progress, label: { ka: "პროგრესი", en: "Progress" }, icon: ChartLine, tone: "mint" },
  ],
  primaryAction: { label: { ka: "ახალი სავარჯიშო", en: "New exercise" }, href: fitnessPaths.newExercise, icon: Plus },
  routes: [
    { index: true, element: <FitnessOverviewPage /> },
    { path: "plans", element: <FitnessPlansPage /> },
    { path: "exercises", element: <FitnessExercisesPage /> },
    { path: "history", element: <FitnessHistoryPage /> },
    { path: "progress", element: <FitnessProgressPage /> },
    { path: "workouts/:id", element: <ActiveWorkoutPage /> },
  ],
};
