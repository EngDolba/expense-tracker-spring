import { ArrowRight, ClipboardList, Dumbbell, History, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { IconTile } from "@/components/ui/icon-tile";
import type { Tone } from "@/components/ui/tone";
import { fitnessPaths } from "@/modules/fitness/paths";

const sections: Array<{ href: string; title: string; detail: string; icon: LucideIcon; tone: Tone }> = [
  {
    href: fitnessPaths.plans,
    title: "Plans",
    detail: "Build sessions and pair exercises as supersets.",
    icon: ClipboardList,
    tone: "sky",
  },
  {
    href: fitnessPaths.exercises,
    title: "Exercises",
    detail: "The library and the target each exercise starts from.",
    icon: Dumbbell,
    tone: "coral",
  },
  {
    href: fitnessPaths.history,
    title: "History",
    detail: "Every completed workout and its logged sets.",
    icon: History,
    tone: "violet",
  },
];

/** The other fitness pages, so the home leads everywhere the sidebar does (it is a drawer on phones). */
export function SectionLinks() {
  return (
    <nav aria-label="Fitness pages" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {sections.map(({ href, title, detail, icon: Icon, tone }) => (
        <Link
          key={href}
          to={href}
          className="pressable flex items-center gap-3 rounded-lg border-2 border-border bg-surface p-4"
        >
          <IconTile tone={tone}>
            <Icon />
          </IconTile>
          <span className="min-w-0 flex-1">
            <strong className="block font-extrabold">{title}</strong>
            <span className="block text-[12.5px] text-ink-soft">{detail}</span>
          </span>
          <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}
