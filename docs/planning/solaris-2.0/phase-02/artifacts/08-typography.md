# 08 — Typography Studies with Real Fonts

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §11. Evidence: `studies/01-typography.html` + `captures/01-typography.1440.png` (real `geist@1.9.2` + IBM Plex Serif renders).

## 1. Fonts evaluated (all real, all OFL-1.1)

| Family                 | Source                                | Files used                        | License                     |
| ---------------------- | ------------------------------------- | --------------------------------- | --------------------------- |
| Geist Sans 400/500     | npm `geist@1.9.2` (vercel/geist-font) | `Geist-Regular/Medium.woff2`      | OFL-1.1                     |
| Geist Mono 400/500     | same                                  | `GeistMono-Regular/Medium.woff2`  | OFL-1.1                     |
| Geist Serif 400        | same                                  | `GeistSerif-Regular.woff2`        | OFL-1.1                     |
| IBM Plex Serif 400/500 | `github.com/IBM/plex` (official)      | `IBMPlexSerif-Regular/Medium.ttf` | OFL-1.1 (© 2017 IBM Corp.) |

No Inter/Arial substitution anywhere in the studies. Binaries stay git-ignored; re-download per `03-font-licensing.md` §2 + IBM/plex paths above.

## 2. Findings (from real renders)

- **Geist Sans hierarchy (pt-BR)**: display 40px/−0.025em, H1 28px/−0.02em, body 15px/1.65, small 13px — calm, institutional, distinctly non-generic next to the phase-01 baseline (which uses the current production stack). Accents (ã, ç, ê, º, …) and punctuation render correctly.
- **Language support**: pt-BR, es-419 (¿…?, ñ, ¡…!) and en-US samples all clean — no tofu, no collisions, tabular and code contexts included.
- **Numerals**: GSUB of Geist Sans Medium verified (`tnum`, `pnum`, `case`, `liga`, ss01–ss11). Side-by-side table shows tnum columns aligning (R$, %, ms). Recommendation: `tnum` opt-in for tables/KPIs/dashboards/feeds via utility; prose stays proportional. Never a global body override.
- **Geist Mono**: code block + inline data legible at 13px on dark; pt-BR comments fine. Confirmed for code/tables/dashboards (matches Master Plan §3 direction).
- **Serif (editorial only)**: Geist Serif Regular = high-contrast display cut, sharp saw-tooth serifs, unmistakable voice, same-vendor coherence with Sans/Mono (one download, one license, one version line). IBM Plex Serif = warmer, text-grade, bookish — excellent but a second vendor voice.
- **Recommendation (PROPOSED, human decides)**: Geist Serif for institutional/editorial display (headlines, concept pages), body text stays in Geist Sans; serif NEVER in functional components (inputs, tables, controls). Plex Serif documented as evaluated alternative. Rationale is use-based (display-cut vs text-cut, single-vendor stack), not family membership alone.
- **Dark + density**: dark section holds contrast; 14px tnum tables + 13px Mono specified for the dense round.

## 3. Relation to existing contracts

The four font-family token contracts identified in phase-01 are preserved. If a future serif-display token is adopted, it EXTENDS (not replaces) the stack — impact and migration noted for `12-phase03-prep`. No token created here.

## 4. Pending

Human choice of serif family (§20 grouped decision) + final type-scale numbers (Phase 03 tokens). The wordmark relation (Sans Medium 500) is already fixed by `07-wordmark-final.md`.

## Resumo (pt-BR)

Estudos com fontes reais: Sans/Mono validados (incl. tnum verificado no GSUB), serifadas comparadas em uso editorial real. Recomendação: Geist Serif só para display editorial, corpo em Sans, nunca em componentes. Família serifada segue PROPOSTA para decisão humana.
