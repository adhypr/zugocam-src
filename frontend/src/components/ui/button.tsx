import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "rounded-xl font-semibold",
    "transition-all duration-200",
    "disabled:pointer-events-none disabled:opacity-50",
    "focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-yellow-400 focus-visible:ring-offset-2",
  ],
  {
    variants: {
      variant: {
        primary: "bg-[#FFD400] text-[#171717] hover:bg-[#E9BD00]",
        dark: "bg-[#171717] text-white hover:bg-[#303030]",
        outline:
          "border border-[#E5E7EB] bg-white text-[#171717] hover:border-[#FFD400] hover:bg-[#FFFBDB]",
        ghost: "bg-transparent text-[#171717] hover:bg-[#F4F5F7]",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },

      size: {
        sm: "min-h-9 px-3 text-xs",
        md: "min-h-11 px-5 text-sm",
        lg: "min-h-13 px-7 text-base",
        icon: "size-11 p-0",
      },
    },

    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant, size, className, type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
