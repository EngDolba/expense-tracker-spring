import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A page body with a wide main column and a narrower side column; one column
 * below 1280px, main first.
 */
export function PageColumns({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.45fr)]", className)}
      {...props}
    />
  );
}

/** Vertical rhythm for a column of cards. */
export function Stack({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("grid grid-cols-1 min-w-0 content-start gap-6", className)} {...props} />;
}
