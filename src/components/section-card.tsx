import type { ReactNode } from "react";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** A titled card: section-label h2, an optional count pill and an optional link. */
export function SectionCard({
  id,
  title,
  count,
  countClass = "bg-muted text-muted-foreground",
  link,
  className,
  children,
}: {
  id: string;
  title: string;
  count?: ReactNode;
  countClass?: string;
  link?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn(cardClass, "flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id={id}
          className="text-section-label text-muted-foreground flex flex-wrap items-center gap-2 uppercase"
        >
          {title}
          {count !== undefined && (
            <span
              className={cn(
                "text-subhead inline-flex min-w-6 items-center justify-center rounded-full px-2 font-semibold tracking-normal normal-case",
                countClass,
              )}
            >
              {count}
            </span>
          )}
        </h2>
        {link}
      </div>
      {children}
    </section>
  );
}
