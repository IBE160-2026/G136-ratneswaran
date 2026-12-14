import { Calendar } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { buttonClass, secondaryClass } from "@/components/classes";
import { getClaims } from "@/lib/supabase/server";

export async function generateMetadata() {
  const t = await getTranslations("home");
  return { title: `${t("surface")} – Arrangly` };
}

const action = "inline-flex items-center justify-center";

export default async function Home() {
  const t = await getTranslations("home");
  const ts = await getTranslations("shell");
  const claims = await getClaims();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <Calendar aria-hidden strokeWidth={1.75} className="text-primary size-12" />
      <h1 className="text-large-title">{t("title")}</h1>
      <p className="text-headline text-muted-foreground">{t("tagline")}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {claims ? (
          <Link href="/events" className={`${buttonClass} ${action}`}>
            {ts("allEvents")}
          </Link>
        ) : (
          <>
            <Link href="/signup" className={`${buttonClass} ${action}`}>
              {ts("signUp")}
            </Link>
            <Link href="/login" className={`${secondaryClass} ${action}`}>
              {ts("logIn")}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
