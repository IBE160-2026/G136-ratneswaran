# Testplan

Sjekkene automatikken ikke dekker, og hva som faktisk er kjørt (Story 11.6). Et punkt er bare krysset av når det har en dato og det står hvem som utførte det.

## Automatiske tester

pgTAP (`supabase/tests/`), Vitest og Playwright (`e2e/`) kjører i CI på hver PR. Kommandoene står i [README](../README.md#sjekker-og-tester). 2026-12-14 besto Vitest (519) og Playwright (157) lokalt.

## Utført av KI i automatisert nettleser

Kjørt med Claude Code og Playwright (Chromium) mot lokal Supabase med demodataene. Dette erstatter ikke de manuelle sjekkene under.

| Dato       | Sjekk                                                                                                                                      | Resultat |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| 2026-12-14 | 320 px uten sideveis rulling: forside, innlogging, registrering, glemt passord, personvern                                                  | OK       |
| 2026-12-14 | 320 px som arrangør: arrangementer, dashbord, oppgaver, oppgaveside, mine oppgaver, tidslinje, gjester, team, spørsmål, innstillinger, profil | OK       |
| 2026-12-14 | 320 px som gjest: velkomst og RSVP                                                                                                         | OK       |
| 2026-12-14 | Feil passord gir melding og ingen innlogging                                                                                               | OK       |
| 2026-12-14 | Registrering med ugyldig e-post og svakt passord gir feil ved feltene                                                                      | OK       |
| 2026-12-14 | Ny oppgave uten tittel og dato gir feil ved feltene                                                                                        | OK       |
| 2026-12-14 | RSVP uten svar gir «Velg ett svar for å gå videre»                                                                                         | OK       |
| 2026-12-14 | Ugyldig invitasjonslenke gir melding om utløpt lenke                                                                                       | OK       |
| 2026-12-14 | Ukjent eller ugyldig arrangement og oppgave gir «ikke tilgang», uten å røpe om de finnes                                                    | OK       |

## Manuelle sjekker (eier)

Kjør `supabase db reset` og `pnpm dev` først.

| Utført (dato) | Sjekk                                                                                                                        | Resultat |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------- |
| [ ]           | Kun tastatur: logg inn, opprett en oppgave, sett status, bytt visning på tidslinjen. Fokus er alltid synlig                   |          |
| [ ]           | Skjermleser (VoiceOver): RSVP fra personlig lenke til bekreftelse (Epic 7)                                                    |          |
| [ ]           | Skjermleser (VoiceOver): dashbordet og en oppgaveside (Epic 5)                                                                |          |
| [ ]           | Personlig gjestelenke åpnet i Safari og i en innebygd nettleser, for eksempel fra en meldingsapp (Epic 7)                     |          |
| [ ]           | UJ-1 til UJ-3 gått gjennom for hånd: arrangør, rolleinnehaver og gjest                                                        |          |
| [ ]           | SM-3 og NFR12 med en førstegangsbruker, etter [flagship-manual-check.md](flagship-manual-check.md)                            |          |
| [ ]           | README fulgt fra ren klon på en maskin uten eksisterende Docker-bilder (Story 11.5)                                           |          |

## Ikke aktuelt: ikke bygget

| Sjekk                                                              | Grunn                                    |
| ------------------------------------------------------------------ | ---------------------------------------- |
| Ordliste-reserven med ekte modellkall (Epic 8) og det ene KI-kallet | Ingen KI-funksjon eller gjesteforespørsler |
| Landingssiden på ekte mobil (Epic 9)                               | Epic 9 er ikke bygget                    |
| Push og e-post med produksjonsoppsett (Epic 10)                    | Epic 10 og produksjon er ikke bygget     |
| Automatisk sletting observert på et testarrangement (Epic 7)       | Story 7.9 er ikke bygget                 |
| Produksjonssjekker, backup og keep-alive (Story 11.1–11.4) | Kuttet 2026-12-14 ([forslag](../_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-14.md)) |

## Feil funnet og rettet under testing

| Dato       | Funn                                                                                    | Funnet av                 | Rettet i                               |
| ---------- | --------------------------------------------------------------------------------------- | ------------------------- | -------------------------------------- |
| 2026-12-14 | `tailwind-merge` fjernet tekststørrelsen ved siden av en farge, så nøkkeltall ble små     | Øye i nettleser           | `src/lib/utils.ts`, med egen test      |
| 2026-12-14 | Knappene på forsiden manglet stil; testene fanget det ikke                               | Gjennomgang av nettleser  | `src/components/classes.ts`            |
| 2026-12-14 | CI feilet fordi en sesjonslogg ikke var formatert                                        | `pnpm format:check` i CI  | PR 144                                 |

Flere funn står i [KI-loggen](ki-logg.md).

## Avklarte punkter fra planfasen

Alle punktene som skulle til `bmad-correct-course` ble avgjort i [sprint-change-proposal-2026-10-13.md](../_bmad-output/planning-artifacts/sprint-change-proposal-2026-10-13.md). Overføringene mellom epics står i [epics.md](../_bmad-output/planning-artifacts/epics.md).

| Punkt | Beslutning                                                                    |
| ----- | ----------------------------------------------------------------------------- |
| C1    | `tasks_*`-funksjonene er `security definer` og sjekker tilgang selv (Epic 4)   |
| C2    | `ai_reserve` er en slik funksjon (Epic 6, ikke bygget)                         |
| C3    | Server Actions kaller aldri tilbakekalte systemfunksjoner (Epic 7)            |
| C4    | E-post ligger i `guest_contacts`, adskilt fra `guests`                        |
| C5    | Auth-brukere slettes i SQL, ikke med Admin-API                                |
| C6    | `route-request` kjører i gjestens egen sesjon (Epic 8, ikke bygget)            |
| C7    | `notifications_emit` er en tom funksjon til e-post bygges (Epic 10)            |
| C8    | Rolleinnehaveres lesetilgang til andre rollers oppgaver er uendret            |

## Åpne beslutninger

- Ny bekreftelse og utlogging av økter ved bytte av passord eller e-post (retro Epic 1).
- Synlighet på tvers av roller for en eid oppgave på tidslinjen (retro Epic 5).

## Sluttsjekk (Story 11.7)

Utført av KI 2026-12-14 mot lokal Supabase, uten produksjon (se endringsforslaget over). Kjørt på `plan/drop-production`, som bare skiller seg fra `main` i dokumentasjon.

| Sjekk                                                                                                   | Resultat                                                                  |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| CI på `main` (commit 203f8ba)                                                                           | Grønn                                                                     |
| ESLint, pgTAP (1261) og Vitest (519)                                                                    | OK                                                                        |
| Playwright, parallelt                                                                                   | 147 av 157; de 10 som feilet, besto alle med `--workers=1` (ustabile under last) |
| Arrangør oppretter og delegerer en oppgave; rolleinnehaver godtar og fullfører; arrangør ser endringen   | OK                                                                        |
| Gjest svarer ja via personlig lenke; arrangørens antall «kommer» øker                                   | OK                                                                        |
| Lenkene i README og testplanen                                                                          | OK                                                                        |

Funnet, ikke rettet: etter RSVP står det «We'll send the details closer to the day», men appen sender ingen e-post.
