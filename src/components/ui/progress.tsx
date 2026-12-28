"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, ...props }, ref) => (
    <div
      ref={ref}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "relative w-full h-2 rounded-full overflow-hidden border border-border bg-secondary",
        className,
      )}
      {...props}
    >
      <div
        className="flex-1 bg-primary transition-all duration-500 ease-out"
        style={{ width: `${value || 0}%` }}
      />
    </div>
  ),
);
Progress.displayName = "Progress";

export { Progress };
