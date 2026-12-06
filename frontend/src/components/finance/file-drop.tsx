import { FileSpreadsheet, Plus } from "lucide-react";
import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A large drop zone around a real file input. Dropping a file puts it into the
 * input, so the surrounding form submits it exactly as if it had been picked.
 * The input stays focusable and in the accessibility tree (visually hidden,
 * not display:none); its accessible name is `label`.
 */
export function FileDrop({
  name,
  accept,
  label,
  title,
  hint,
  required,
}: {
  name: string;
  accept: string;
  label: string;
  title: ReactNode;
  hint: ReactNode;
  required?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const files = event.dataTransfer.files;
    if (!files.length || !input.current) return;
    input.current.files = files;
    setFileName(files[0].name);
  }

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "relative flex cursor-pointer flex-col gap-5 rounded-lg border-2 border-border bg-yellow bg-stripes p-6 text-on-accent shadow-hard-lg transition-transform",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-border",
        dragging && "-translate-x-0.5 -translate-y-0.5 shadow-hard-xl",
      )}
    >
      <input
        ref={input}
        type="file"
        aria-label={label}
        name={name}
        accept={accept}
        required={required}
        onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
        className="sr-only"
      />
      <span className="grid size-16 place-items-center rounded-lg border-2 border-border bg-surface text-ink shadow-hard">
        {fileName ? <FileSpreadsheet size={28} /> : <Plus size={30} strokeWidth={2.5} />}
      </span>
      <span>
        <span className="heading-display block text-[clamp(1.8rem,3.4vw,2.6rem)]">{title}</span>
        <span className="mt-2 block text-[14px] font-medium">{fileName ?? hint}</span>
      </span>
    </label>
  );
}
