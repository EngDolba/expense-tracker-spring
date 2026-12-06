import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { controlStyles } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: ReactNode };

/**
 * A styled select for long or nested lists. It submits with its form under
 * `name`, like a native select.
 */
export function Select({
  name,
  options,
  placeholder,
  defaultValue,
}: {
  name: string;
  options: SelectOption[];
  placeholder: string;
  defaultValue?: string;
}) {
  return (
    <RadixSelect.Root name={name} defaultValue={defaultValue}>
      <RadixSelect.Trigger
        aria-label={placeholder}
        className={cn(
          controlStyles,
          "flex h-10 items-center justify-between gap-2 text-left data-[placeholder]:text-ink-faint",
        )}
      >
        <span className="truncate">
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon className="text-ink-soft">
          <ChevronDown size={16} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-80 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border-2 border-border bg-surface p-1 text-ink shadow-hard-lg"
        >
          <RadixSelect.Viewport>
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="relative flex min-h-9 cursor-pointer select-none items-center rounded-sm py-2 pl-8 pr-3 text-[13px] outline-none data-[highlighted]:bg-yellow data-[highlighted]:text-on-accent"
              >
                <RadixSelect.ItemIndicator className="absolute left-2.5">
                  <Check size={14} />
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
