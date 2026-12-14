---
title: Sprint Change Proposal — cut production deployment (Stories 11.1–11.4)
date: 2026-12-14
status: approved
scope: moderate (four stories cut from Core; Story 11.7 narrowed to a local check; no code, schema or architecture change)
branch: plan/drop-production
---

# Sprint Change Proposal — cut production deployment

## 1. Issue summary

**Trigger.** The day before the feature freeze (2026-12-15), Epic 11's production stories were still unbuilt.

**Decision (owner).** Drop Stories 11.1–11.4, and with them the whole Vercel part: they are judged less relevant than the amount of work they require before the deadline.

**State at the decision.** The app runs locally from the README. The CI deploy job exists but has never run: `SUPABASE_ACCESS_TOKEN` is not set, and no Vercel production environment, SMTP sender or backup job has been set up.

## 2. Impact analysis

| Item | Effect |
| --- | --- |
| 11.1 Production environment and secrets | Cut |
| 11.2 CI deploy pipeline to production | Cut; the inactive deploy job from Story 1.3 stays as it is |
| 11.3 Backup routine and keep-alive | Cut; there is no production database to back up |
| 11.4 Flagship scenario in production | Cut; the scenario runs locally from `supabase/seed.sql` |
| 11.5 README | Built without the production fallback link; it is not met |
| 11.6 Test plan | Production checks are listed as not applicable |
| 11.7 Launch check | Narrowed: CI green and the three journeys walked locally |
| SM-1, NFR11 | **Not met**: both require a deployed app |
| NFR2 | EU hosting is not exercised, since nothing is hosted |
| NFR14, NFR15 | Not applicable without production |
| NFR9 | Unaffected: pgTAP, Vitest and Playwright run in CI against local Supabase |

**Architecture and UX.** AD-15 and AD-20 still describe how a deployment would work; nothing changes in them.

## 3. Recommended approach

MVP review (reduce scope). No rollback: nothing built depends on production.

**Risk.** A reader without Docker cannot try the app, and the success metric SM-1 is missed. Both are stated openly in the README rather than hidden.

## 4. Changes

- `epics.md`: Release tiers row for Epic 11; a *Cut* tier line on Stories 11.1–11.4; a local-only note on Stories 11.5 and 11.7.
- PRD §7: a dated note on SM-1.
- `sprint-status.yaml`: a comment marking 11.1–11.4 as cut.
- `README.md`, `docs/testplan.md`, `docs/refleksjonsnotater.md`: state the cut and the reason.

## 5. Handoff

Developer agent applies the edits in one pull request; the owner reviews and merges. Done when the four documents agree that production is cut and no text claims the app is deployed.
