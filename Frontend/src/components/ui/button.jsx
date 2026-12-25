import { cva } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-lg text-center font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground forced-colors:border-2 enabled:hover:bg-primary-strong [a&]:hover:bg-primary-strong",
        outline:
          "border-2 border-primary bg-background text-primary enabled:hover:bg-tint [a&]:hover:bg-tint",
        ghost: "text-primary enabled:hover:bg-tint [a&]:hover:bg-tint",
        destructive:
          "border-2 border-destructive bg-background text-destructive enabled:hover:bg-destructive enabled:hover:text-background",
        overlay:
          "text-white enabled:hover:bg-white/20 focus-visible:outline-white",
      },
      size: {
        default: "min-h-11 px-5 py-1.5",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
