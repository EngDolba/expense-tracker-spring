import { useCallback, useState } from "react";
import { readStored, writeStored } from "@/lib/storage";

/** useState remembered per device in localStorage, for small UI preferences such as a collapsed sidebar. */
export function useStoredState<T>(key: string, initial: T): [T, (next: T) => void] {
  const [value, setValue] = useState(() => readStored(key, initial));
  const update = useCallback(
    (next: T) => {
      setValue(next);
      writeStored(key, next);
    },
    [key],
  );
  return [value, update];
}
