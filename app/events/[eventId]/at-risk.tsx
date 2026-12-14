import { getTranslations } from "next-intl/server";
import { SectionCard } from "@/components/section-card";
import { Skeleton } from "@/components/ui/skeleton";
import { classifyDashboard } from "@/modules/tasks/dashboard";
import { loadListed } from "./tasks/load-listed";
import { TaskRow } from "./tasks/task-row";

export async function AtRisk({
  event,
  viewerId,
}: {
  event: { id: string; organizer_id: string };
  viewerId: string;
}) {
  const t = await getTranslations();
  const { listed, leadRoleIds } = await loadListed(event, viewerId, true);
  const { atRisk } = classifyDashboard(
    listed.map((x) => x.dash),
    { id: viewerId, isOrganizer: event.organizer_id === viewerId, leadRoleIds },
  );
  const rows = new Map(listed.map((x) => [x.row.id, x.row]));
  return (
    <SectionCard
      id="at-risk"
      title={t("dashboard.atRisk")}
      count={atRisk.length > 0 ? t("status.atRisk", { count: atRisk.length }) : undefined}
      countClass="border-at-risk text-at-risk-text border"
      className="max-w-2xl"
    >
      {atRisk.length === 0 ? (
        <p className="text-muted-foreground">{t("dashboard.atRiskEmpty")}</p>
      ) : (
        <ul className="divide-border flex flex-col divide-y">
          {atRisk.map((task) => (
            <TaskRow key={task.id} eventId={event.id} task={rows.get(task.id)!} />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function AtRiskSkeleton() {
  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-14" />
      <Skeleton className="h-14" />
    </div>
  );
}
