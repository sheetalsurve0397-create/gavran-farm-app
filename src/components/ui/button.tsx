import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-normal break-words text-center leading-tight rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed sm:whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border border-gold/75 bg-primary font-bold text-primary-foreground shadow-card hover:bg-primary-deep hover:border-gold",
        gold: "border border-gold-deep/60 bg-gold font-extrabold text-gold-foreground shadow-card hover:bg-gold-deep hover:text-pine-foreground",
        destructive:
          "bg-destructive font-bold text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border-[1.5px] border-input bg-card font-semibold text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "border border-card-line bg-secondary font-semibold text-secondary-foreground shadow-sm hover:bg-secondary/85",
        ghost: "font-semibold hover:bg-accent hover:text-accent-foreground",
        link: "font-bold text-primary underline-offset-4 hover:underline",
        soft: "border border-card-line bg-secondary font-semibold text-secondary-foreground hover:bg-accent",
      },
      size: {
        default: "min-h-[44px] px-3.5 py-2 md:min-h-9 md:h-9 md:px-4",
        sm: "min-h-[44px] rounded-md px-3 py-1.5 text-xs md:min-h-8 md:h-8 md:py-1",
        lg: "min-h-[44px] rounded-md px-5 py-2.5 sm:px-8",
        xl: "min-h-12 rounded-xl px-5 py-2.5 text-base font-semibold sm:px-6",
        icon: "size-11 md:size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
