import { cn } from "@/lib/utils";
import { forwardRef, type ButtonHTMLAttributes } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        {
          "bg-accent text-accent-foreground hover:bg-accent/90 shadow-sm": variant === "default",
          "border border-border bg-transparent hover:bg-white/5 text-foreground": variant === "outline",
          "hover:bg-white/5 text-foreground": variant === "ghost",
          "bg-destructive text-white hover:bg-destructive/90": variant === "destructive",
        },
        {
          "h-9 px-4": size === "default",
          "h-7 px-2.5 text-xs": size === "sm",
          "h-11 px-6": size === "lg",
          "h-9 w-9": size === "icon",
        },
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
