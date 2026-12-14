import { Lock } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SectionCard } from "@/components/section-card";
import { Skeleton } from "@/components/ui/skeleton";
import { eventPath } from "@/modules/events/list";
import { classifyDashboard, summarizeRoles } from "@/modules/tasks/dashboard";
import { RsvpPie, RsvpSwatch } from "./rsvp-pie";
import { loadRsvp } from "./load-rsvp";
import { loadListed } from "./tasks/load-listed";

const share = (part: number, of: { done: number; open: number }) =>
  `${(100 * part) / Math.max(of.done + of.open, 1)}%`;

export async function OnTrack({
  event,
  viewerId,
}: {
  event: { id: string; organizer_id: string; guest_count: number | null };
  viewerId: string;
}) {
  const t = await getTranslations();
  const organizer = event.organizer_id === viewerId;
  const { listed, leadRoleIds, memberRoleIds, roles, members } = await loadListed(
    event,
    viewerId,
    true,
  );
  const dash = listed.map((x) => x.dash);
  const summaries = summarizeRoles(dash, roles, { isOrganizer: organizer, memberRoleIds });
  const { inactiveRoleTasks } = classifyDashboard(dash, {
    id: viewerId,
    isOrganizer: organizer,
    leadRoleIds,
  });
  const rsvp = await loadRsvp(event, viewerId);
  const byId = new Map(roles.map((r) => [r.id, r]));
  const base = eventPath(event.id);
  return (
    <SectionCard id="on-track" title={t("dashboard.onTrack")}>
      {summaries.length === 0 && (
        <p className="text-muted-foreground">{t("dashboard.onTrackEmpty")}</p>
      )}
      <ul className="divide-border flex flex-col divide-y">
        {summaries.map((s) => {
          const role = byId.get(s.roleId)!;
          const mine = members.filter((m) => m.role_id === s.roleId);
          const lead = mine.find((m) => m.is_lead);
          return (
            <li key={s.roleId} className="flex flex-col gap-1 py-3">
              <h3 className="text-headline">{role.name}</h3>
              <p className="text-subhead text-muted-foreground">
                {lead
                  ? t("events.team.lead.current", { name: lead.name })
                  : t("events.team.lead.none")}
              </p>
              <p className="text-subhead">
                {mine.map((m, i) => (
                  <span key={m.user_id}>
                    {i > 0 && ", "}
                    {m.name}
                    {m.joined_at === null && (
                      <span className="text-muted-foreground">
                        {" · "}
                        {t("events.team.people.pending")}
                      </span>
                    )}
                  </span>
                ))}
              </p>
              {s.readable ? (
                <Link
                  href={`${base}/tasks`}
                  className="min-h-touch hover:bg-muted -mx-2 flex flex-wrap items-center gap-x-4 rounded-sm px-2 py-2"
                >
                  <span className="sr-only">{role.name}: </span>
                  <span>{t("dashboard.done", { count: s.done })}</span>
                  <span>{t("dashboard.open", { count: s.open })}</span>
                  <span>{t("dashboard.overdue", { count: s.overdue })}</span>
                  {/* Decorative: the counts beside it say the same in words. */}
                  <span
                    aria-hidden
                    className="bg-muted flex h-1.5 w-full overflow-hidden rounded-full"
                  >
                    <span className="bg-primary" style={{ width: share(s.done, s) }} />
                    <span className="bg-status-overdue" style={{ width: share(s.overdue, s) }} />
                  </span>
                </Link>
              ) : (
                <p className="text-subhead text-muted-foreground inline-flex items-center gap-1.5">
                  <Lock aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
                  {t("dashboard.unreadable", { role: role.name })}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {rsvp ? (
        <div className="flex flex-wrap items-center gap-4 py-2">
          {rsvp.invited > 0 && (
            <RsvpPie
              label={t("dashboard.rsvp.pie", rsvp)}
              coming={rsvp.coming}
              notComing={rsvp.notComing}
              notAnswered={rsvp.notAnswered}
            />
          )}
          <table>
            <caption className="text-headline text-left">{t("dashboard.rsvp.title")}</caption>
            <tbody>
              {(["invited", "coming", "notComing", "notAnswered", "headcount"] as const).map(
                (key) => (
                  <tr key={key}>
                    <th scope="row" className="pr-4 text-left font-normal">
                      {rsvp.invited > 0 && key !== "invited" && key !== "headcount" && (
                        <RsvpSwatch slice={key} />
                      )}
                      {t(`dashboard.rsvp.${key}`)}
                    </th>
                    <td className="text-right tabular-nums">{rsvp[key]}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      ) : (
        event.guest_count !== null && (
          <p>{t("dashboard.rsvp.expected", { count: event.guest_count })}</p>
        )
      )}
      {organizer && inactiveRoleTasks > 0 && (
        <p>
          <Link href={`${base}/team`} className="underline">
            {t("dashboard.inactiveRoleTasks", { count: inactiveRoleTasks })}
          </Link>
        </p>
      )}
    </SectionCard>
  );
}

export function OnTrackSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </div>
  );
}
