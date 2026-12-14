import { Clock, Plus } from "lucide-react";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StatusLabel } from "@/components/status-label";
import { Skeleton } from "@/components/ui/skeleton";
import { getClaims } from "@/lib/supabase/server";
import {
  daysUntil,
  eventDateFormat,
  eventPath,
  isDraft,
  isPast,
  missingForPublish,
} from "@/modules/events/list";
import { loadEvent } from "./load-event";
import { AtRisk, AtRiskSkeleton } from "./at-risk";
import { NeedsYou, NeedsYouSkeleton } from "./needs-you";
import { OnTrack, OnTrackSkeleton } from "./on-track";
import { KeyTiles, KeyTilesSkeleton, NextDeadlines } from "./overview";
import { PublishBanner } from "./publish-dialog";

type Props = {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ published?: string }>;
};

export async function generateMetadata({ params }: Props) {
  if (!(await getClaims())) return { title: "Arrangly" };
  const t = await getTranslations();
  const event = await loadEvent((await params).eventId);
  return {
    title: `${t("events.home.surface")} – ${event.name ?? t("events.draft.untitled")} – Arrangly`,
  };
}

// The Dashboard: the Event landing page for the Organizer and every joined Role-holder.
export default async function EventHomePage({ params, searchParams }: Props) {
  const { eventId } = await params;
  const { published } = await searchParams;
  const claims = await getClaims();
  if (!claims) redirect(`/login?next=/events/${eventId}`);
  const event = await loadEvent(eventId);
  const t = await getTranslations("events");
  const format = await getFormatter();
  const organizer = event.organizer_id === claims.sub;
  // Published past and cancelled Events are read-only; the database refuses their changes too.
  const readOnly = !isDraft(event) && isPast(event, new Date());
  const days =
    event.starts_at && !event.cancelled_at
      ? daysUntil(event.starts_at, event.time_zone, new Date())
      : -1;
  const props = { event, viewerId: claims.sub };
  return (
    <div className="flex flex-col gap-section-gap py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-large-title break-words">{event.name ?? t("draft.untitled")}</h1>
          <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
            {event.starts_at && (
              <span>{format.dateTime(new Date(event.starts_at), eventDateFormat(event))}</span>
            )}
            {days >= 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
                {t("home.daysLeft", { days })}
              </span>
            )}
            {event.cancelled_at ? (
              <StatusLabel status="cancelled" />
            ) : (
              <span className="bg-primary-soft text-primary text-subhead rounded-full px-3 py-0.5 font-semibold">
                {t(event.published_at ? "home.published" : "home.draft")}
              </span>
            )}
          </p>
        </div>
        {organizer && !readOnly && !event.cancelled_at && (
          <Link
            href={`${eventPath(eventId)}/tasks#new-task`}
            className={
              "bg-primary text-primary-foreground min-h-touch inline-flex items-center gap-1.5 rounded-full px-6"
            }
          >
            <Plus aria-hidden strokeWidth={1.75} className="size-4" />
            {t("home.newTask")}
          </Link>
        )}
      </header>
      {event.cancelled_at && event.cancellation_note && (
        <p className="break-words whitespace-pre-line">{event.cancellation_note}</p>
      )}
      {published === "1" && event.published_at && <p role="status">{t("home.publishedStatus")}</p>}
      {/* A joined member reads the Event too (3.7); only the Organizer publishes. */}
      {isDraft(event) && organizer && (
        <PublishBanner eventId={eventId} missing={missingForPublish(event)} />
      )}
      <Suspense fallback={<KeyTilesSkeleton />}>
        <KeyTiles {...props} />
      </Suspense>
      <div className="grid items-start gap-section-gap lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col gap-section-gap">
          <Suspense fallback={<NeedsYouSkeleton />}>
            <NeedsYou {...props} />
          </Suspense>
          <Suspense fallback={<AtRiskSkeleton />}>
            <AtRisk {...props} />
          </Suspense>
          <Suspense fallback={<OnTrackSkeleton />}>
            <OnTrack {...props} />
          </Suspense>
        </div>
        <Suspense fallback={<Skeleton className="h-64" />}>
          <NextDeadlines {...props} />
        </Suspense>
      </div>
    </div>
  );
}
