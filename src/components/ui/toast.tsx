"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

interface ToastProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  variant?: "default" | "destructive" | "success" | "info";
  className?: string;
}

const variants = {
  default: "bg-card text-card-foreground border border-border",
  destructive: "bg-destructive text-destructive-foreground border border-destructive/30",
  success: "bg-green-50 text-green-900 border border-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/50",
  info: "bg-blue-50 text-blue-900 border border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/50",
};

const icons = {
  default: Info,
  destructive: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ className, variant = "default", title, description, ...props }, ref) => {
    const Icon = icons[variant];
    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center gap-3 p-4 rounded-xl text-sm font-medium shadow-lg",
          variants[variant],
          className,
        )}
        {...props}
      >
        <Icon className="h-4 w-4" />
        <div className="space-y-1">
          {title && <p className="font-semibold">{title}</p>}
          {description && <p className="text-sm opacity-90">{description}</p>}
        </div>
      </div>
    );
  },
);
Toast.displayName = "Toast";

export { Toast };
