import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils";

export type StyledPartProps<C extends ElementType> = Omit<ComponentProps<C>, "className"> & {
  className?: string;
};

/**
 * Wraps a behavior part with ComposeUI's base classes. A `className` passed at
 * the call site is merged last, so it can override any base utility.
 */
export function styledPart<C extends ElementType>(Part: C, base: string, displayName?: string) {
  function StyledPart({ className, ...props }: StyledPartProps<C>) {
    const Component = Part as ElementType;
    return <Component className={cn(base, className)} {...props} />;
  }
  StyledPart.displayName = displayName;
  return StyledPart;
}
