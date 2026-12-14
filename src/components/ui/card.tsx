import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** DESIGN.md section-card surface: 1.5px hairline border, light-only shadow. */
export const cardClass =
  "bg-card rounded-md border-[1.5px] p-card-pad shadow-card lg:rounded-lg dark:shadow-none";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card" className={cn(cardClass, className)} {...props} />;
}
