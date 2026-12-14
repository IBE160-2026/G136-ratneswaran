# Gruppe G136 - Arrangly

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Arrangly er en webapp for å planlegge arrangementer som bryllup og fester. Arrangøren får oppgaver fordelt på roller, et dashbord, en tidslinje og en gjesteliste med påmelding (RSVP). Hjelperne inviteres inn i hver sin rolle og ser det rollen gir tilgang til.

**Appen kjører lokalt.** Produksjonssetting er [kuttet med vilje](#kuttet-med-vilje), så det finnes ingen nettadresse å prøve den på.

![Dashbordet til arrangøren](docs/images/dashboard.png)

## Krav

Dette må være installert før du starter:

| Verktøy        | Versjon                             |
| -------------- | ----------------------------------- |
| Git            | nyere versjon                       |
| Node.js        | 24 eller nyere                      |
| pnpm           | 12 (prosjektet er låst til 12.11.2) |
| Docker Desktop | må kjøre                            |
| Supabase CLI   | 2.x                                 |

Portene 3000 og 54321–54327 må være ledige. Ingen API-nøkler eller personlige kontoer trengs.

## Kom i gang

```bash
git clone https://github.com/IBE160-2026/G136-ratneswaran.git && cd G136-ratneswaran
pnpm install
cp .env.example .env.local
supabase start
# Skriver den lokale hemmelige nøkkelen inn i .env.local
key=$(supabase status -o env | grep '^SECRET_KEY=' | cut -d= -f2 | tr -d '"') && sed -i '' "s|^SUPABASE_SECRET_KEY=.*|SUPABASE_SECRET_KEY=$key|" .env.local
pnpm dev
```

Åpne http://localhost:3000. Første gang laster `supabase start` ned Docker-bilder, så det tar noen minutter.

`sed -i ''` er macOS-formen; på Linux bruker du `sed -i`.

Demodataene legges inn når databasen opprettes. Vil du starte på nytt med ferske data, kjør `supabase db reset`. Det sletter alt du selv har lagt inn lokalt. Fristene regnes fra den dagen databasen ble fylt.

## Demobrukere

Alle har passordet `abcdefg1` og hører til arrangementet _Demo 40th Birthday_. Personene er oppdiktet.

| E-post                           | Perspektiv                     | Hva du ser                                                                         |
| -------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------- |
| `demo.organizer@example.com`     | Arrangør (Olga)                | Alt: alle roller og oppgaver, gjester, team, spørsmål og innstillinger             |
| `demo.venue@example.com`         | Rolleleder for Lokale (Vera)   | Lokale-oppgavene, blant annet en delegert oppgave som venter på at Vera godtar den |
| `demo.food@example.com`          | Mat og drikke (Finn)           | Mat og drikke-oppgavene, hvorav én er forfalt                                      |
| `demo.guests@example.com`        | Gjester (Gwen)                 | Dashbordet og gjestelisten                                                         |
| `demo.entertainment@example.com` | Invitert, ikke blitt med (Ida) | Ingen arrangementer. Viser at en invitasjon alene ikke gir tilgang                 |

Språket følger nettleseren: norsk eller engelsk. Oppgavetitlene i demodataene er på engelsk.

### Gjestens perspektiv

Gjester har ikke passord. De får en personlig lenke:

1. Logg inn som `demo.organizer@example.com` og gå til **Gjester**.
2. Velg **Del** på en gjest, for eksempel _Seed Guest 01_, og så **Kopier lenke**.
3. Åpne lenken i et privat vindu, trykk **Fortsett** og svar på invitasjonen.

<img src="docs/images/gjest-rsvp.png" alt="Gjestens RSVP-skjema på mobil" width="320">

### Ting å prøve

- **Arrangør:** se _Trenger deg_ på dashbordet, åpne oppgaven _Order tables_ med det meldte problemet, deleger en oppgave og se tidslinjen.
- **Rolleleder:** godta den delegerte oppgaven, sett status og skriv et notat.
- **Ny bruker:** registrer deg med e-post og passord. Bekreftelses-e-posten ligger i Mailpit på http://127.0.0.1:54324.

| Oppgave                                  | Tidslinje                                |
| ---------------------------------------- | ---------------------------------------- |
| ![Oppgavesiden](docs/images/oppgave.png) | ![Tidslinjen](docs/images/tidslinje.png) |

## Levert mot planlagt

Planen deler omfanget i Core og fire Target-trinn ([epics.md](_bmad-output/planning-artifacts/epics.md), _Release tiers_; [vedtaket](_bmad-output/planning-artifacts/sprint-change-proposal-2026-10-12.md)). **Appen har ingen KI-funksjon.** KI er brukt til å bygge den, se [KI-loggen](docs/ki-logg.md).

**Levert**

- Konto, innlogging, innstillinger og app-ramme (Epic 1)
- Arrangement, spørsmål, roller og gjesteliste (Epic 2)
- Invitasjon til roller med lenke, rolleleder og rollebasert tilgang (Story 3.5–3.10)
- Oppgaver, deloppgaver, avhengigheter, status, delegering og _Mine oppgaver_ (Story 4.1–4.5, 4.7, 4.9)
- Fra Target 2: godta delegert oppgave med 48-timersregel (4.6) og problemflagg (4.8)
- Dashbord og tidslinje (Epic 5)
- Personlig gjestelenke, RSVP, gjestens side, gjesteoversikt og sletting av gjestedata (Story 7.1, 7.3, 7.5, 7.7, 7.8, 7.10)
- Visuell polering (Epic 12)

**Ikke levert**

- KI-assistenten og foreslåtte oppgaver (Epic 6, Story 4.13–4.14, Target 1 og 4)
- Beslutningsoppgaver (Story 4.10–4.12), allergi, mat og hotell, og automatisk sletting (Story 7.4, 7.9) (Target 2)
- E-post fra appen, varsler, kunngjøringer, delt arrangementslenke og gjestekonto (Story 3.1–3.4, 7.2, 7.6, Epic 10, Target 3)
- Gjesteforespørsler, landingsside og kjøreplan (Epic 8 og 9, Target 4)

### Kuttet med vilje

Story 11.1–11.4 (produksjonsmiljø på Vercel og Supabase, deploy fra CI, backup og demodata i produksjon) var Core, men ble kuttet 2026-12-14: arbeidet de krevde før fristen ble vurdert som for stort i forhold til nytten. Dermed er suksesskriteriet SM-1 (en deployet app) ikke nådd. Se [endringsforslaget](_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-14.md).

## Kjente begrensninger

- **Google- og GitHub-innlogging virker ikke lokalt.** Google-oppsettet har plassholdere, og GitHub peker på en falsk server som bare kjører under `pnpm test:e2e` (se [docs/oauth-testing.md](docs/oauth-testing.md)). Bruk e-post og passord.
- Melder `supabase start` `port is already allocated`, kjører en annen lokal Supabase. Stopp alle med `supabase stop --all`.
- Alle utsjekker av repoet deler én lokal database, fordi `project_id` i `supabase/config.toml` er den samme.

## Sjekker og tester

Alle kjører mot lokal Supabase. Stopp `pnpm dev` før Playwright. Noen nettlesertester kan feile under last; kjør da `pnpm test:e2e --workers=1`.

```bash
pnpm lint && pnpm format:check   # ESLint og Prettier
supabase test db                 # pgTAP
pnpm test                        # Vitest
pnpm exec playwright install chromium && pnpm test:e2e   # Playwright, ca. 10 minutter
.githooks/test.sh                # git-hookene
```

## Mapper

| Mappe                              | Innhold                                          |
| ---------------------------------- | ------------------------------------------------ |
| `app/`                             | Sider og API-ruter (Next.js App Router)          |
| `src/modules/`                     | Forretningslogikk per område                     |
| `src/components/`, `src/lib/`      | Delte komponenter og hjelpefunksjoner            |
| `supabase/`                        | Migrasjoner (RLS og funksjoner), demodata, pgTAP |
| `e2e/`                             | Playwright-tester                                |
| `messages/`                        | All tekst i appen, på bokmål og engelsk          |
| `docs/`                            | Prosessdokumentasjon                             |
| `_bmad-output/`                    | Planleggings- og gjennomføringsdokumenter (BMad) |
| `.githooks/`, `.github/`, `.logs/` | Commit-regler, CI og sesjonslogger               |

## Dokumentasjon

- [Krav (PRD)](_bmad-output/planning-artifacts/prds/prd-Arrangly-2026-09-22/prd.md)
- [Arkitektur](_bmad-output/planning-artifacts/architecture/architecture-Arrangly-2026-09-29/ARCHITECTURE-SPINE.md)
- [Design](_bmad-output/planning-artifacts/ux-designs/ux-Arrangly-2026-09-27/DESIGN.md) og [brukeropplevelse](_bmad-output/planning-artifacts/ux-designs/ux-Arrangly-2026-09-27/EXPERIENCE.md)
- [Epics og stories](_bmad-output/planning-artifacts/epics.md)
- [KI-logg](docs/ki-logg.md) og [refleksjonsnotater](docs/refleksjonsnotater.md)
- [Testplan](docs/testplan.md)
- [Sensorkriterier som krav](docs/sensor-criteria.md)
- [Team](docs/team.md)

## Medlemmer

- Aumgaran Opedal Ratneswaran
