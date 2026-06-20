import { cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactElement } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  asChild?: boolean;
};

export function Button({ className, variant = "primary", asChild, children, ...props }: ButtonProps) {
  const classes = cn(
    "focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
    variant === "primary" && "bg-primary text-white hover:opacity-90",
    variant === "secondary" && "border border-border bg-card hover:bg-muted",
    variant === "danger" && "bg-danger text-white hover:opacity-90",
    variant === "ghost" && "hover:bg-muted",
    className
  );

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>;
    return cloneElement(child, { className: cn(classes, child.props.className) });
  }

  return (
    <button
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
}
