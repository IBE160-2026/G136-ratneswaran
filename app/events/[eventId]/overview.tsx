import { CircleAlert, ListChecks, Users } from "lucide-react";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SectionCard } from "@/components/section-card";
import { cardClass } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { eventPath } from "@/modules/events/list";
import { loadRsvp } from "./load-rsvp";
import { loadListed } from "./tasks/load-listed";

type Props = {
  event: { id: string; organizer_id: string };
  viewerId: string;
};

// The open Tasks the viewer can read, in active Roles, as On track counts them.
async function openTasks({ event, viewerId }: Props) {
  const { listed } = await loadListed(event, viewerId, true);
  const live = listed.filter((x) => !x.obsolete && x.dash.roleActive);
  return { live, open: live.filter((x) => x.dash.status !== "done") };
}

function Tile({
  icon: Icon,
  label,
  value,
  context,
  progress,
  alert = false,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  context: string;
  progress?: number;
  alert?: boolean;
}) {
  return (
    <li className={cn(cardClass, "flex flex-col gap-1", alert && "border-status-overdue")}>
      <span
        className={cn(
          "text-subhead flex items-center gap-1.5",
          alert ? "text-status-overdue" : "text-muted-foreground",
        )}
      >
        <Icon aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
        {label}
      </span>
      <span className={cn("text-large-title tabular-nums", alert && "text-status-overdue")}>
        {value}
      </span>
      <span className="text-subhead text-muted-foreground">{context}</span>
      {progress !== undefined && (
        <span aria-hidden className="bg-muted mt-1 flex h-1.5 overflow-hidden rounded-full">
          <span className="bg-primary" style={{ width: `${100 * progress}%` }} />
        </span>
      )}
    </li>
  );
}

const tileGrid = "grid gap-section-gap min-[360px]:grid-cols-2 lg:grid-cols-3";

/** Numbers only, from the rows the viewer's session reads: no names and no guest data. */
export async function KeyTiles(props: Props) {
  const t = await getTranslations("dashboard.tiles");
  const { live, open } = await openTasks(props);
  const late = open.filter((x) => x.dash.overdue);
  const oldest = Math.max(0, ...late.map((x) => x.row.overdueDays ?? 0));
  const rsvp = await loadRsvp(props.event, props.viewerId);
  const answered = rsvp ? rsvp.invited - rsvp.notAnswered : 0;
  return (
    <ul aria-label={t("label")} className={tileGrid}>
      <Tile
        icon={ListChecks}
        label={t("open")}
        value={open.length}
        context={t("ofTotal", { total: live.length })}
        progress={live.length ? (live.length - open.length) / live.length : 0}
      />
      <Tile
        icon={CircleAlert}
        label={t("overdue")}
        value={late.length}
        context={late.length ? t("oldest", { days: oldest }) : t("noneOverdue")}
        alert={late.length > 0}
      />
      {rsvp && (
        <Tile
          icon={Users}
          label={t("answered")}
          value={answered}
          context={t("ofTotal", { total: rsvp.invited })}
          progress={rsvp.invited ? answered / rsvp.invited : 0}
        />
      )}
    </ul>
  );
}

export function KeyTilesSkeleton() {
  return (
    <div className={tileGrid}>
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  );
}

/** The five soonest open Tasks, computed per request and never stored. */
export async function NextDeadlines(props: Props) {
  const t = await getTranslations("dashboard");
  const format = await getFormatter();
  const { open } = await openTasks(props);
  const next = open
    .filter((x) => x.row.deadline)
    .toSorted(
      (a, b) =>
        a.row.deadline!.localeCompare(b.row.deadline!) || a.row.title.localeCompare(b.row.title),
    )
    .slice(0, 5);
  // Deadlines are calendar dates, so they format in UTC and never shift a day.
  const part = (deadline: string, options: { month: "short" } | { day: "numeric" }) =>
    format.dateTime(new Date(`${deadline}T12:00:00Z`), { ...options, timeZone: "UTC" });
  let body: ReactNode = <p className="text-muted-foreground">{t("nextEmpty")}</p>;
  if (next.length) {
    body = (
      <ol className="divide-border flex flex-col divide-y">
        {next.map(({ row }) => (
          <li key={row.id}>
            <Link
              href={`${eventPath(props.event.id)}/tasks/${row.id}`}
              className="min-h-row-min hover:bg-muted flex items-center gap-3 rounded-sm px-1 py-2"
            >
              <span className="bg-muted flex w-12 shrink-0 flex-col items-center rounded-sm py-1">
                <span className="text-caption text-muted-foreground uppercase">
                  {part(row.deadline!, { month: "short" })}
                </span>
                <span className="text-headline tabular-nums">
                  {part(row.deadline!, { day: "numeric" })}
                </span>
              </span>
              <span className="min-w-0">
                <span className="block font-semibold break-words">{row.title}</span>
                <span className="text-subhead text-muted-foreground block">{row.roleName}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <SectionCard id="next-deadlines" title={t("next")}>
      {body}
    </SectionCard>
  );
}
