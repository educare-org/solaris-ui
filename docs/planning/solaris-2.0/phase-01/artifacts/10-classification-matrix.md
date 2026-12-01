# 10 — Classification Matrix (Phase 01, evidence-backed)

> Language: English (permanent planning artifact).
> Revision `64017dd2`. Scale: PRESERVE / REFINE / REDESIGN / REWORK / SIMPLIFY (accidental complexity) / INVESTIGATE.
> Dimensions: Eng = engineering, App = appearance, Mot = motion, A11y, Perf.
> Sources: artifacts 01–09, 13. No production edits.

## Component / area verdicts

| Area                                                                         | Eng         | App           | Mot         | A11y        | Perf        | Notes / evidence                                                                                                                            |
| ---------------------------------------------------------------------------- | ----------- | ------------- | ----------- | ----------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Button (+icon-button, button-group)                                          | PRESERVE    | REFINE        | PRESERVE    | REFINE      | PRESERVE    | Solid showcase matrix; props-table stacking (F-01), disabled-contrast to measure → Phase 06                                                 |
| Input / Form-field / Textarea                                                | PRESERVE    | REFINE        | PRESERVE    | REFINE      | PRESERVE    | Invalid-state language good; input adversarial + focus gaps (13) → Phase 06/08                                                              |
| Select                                                                       | PRESERVE    | APPROVE-notes | PRESERVE    | REFINE      | PRESERVE    | Reference animation; exit delegated to popover, guard selector normalization candidate; Escape-mid-animation + in-dialog gaps → Phase 04/06 |
| Segmented Control                                                            | PRESERVE    | APPROVE-notes | PRESERVE    | PRESERVE    | PRESERVE    | rAF-gated indicator, interruptible; motion-lab reference → Phase 04                                                                         |
| Card                                                                         | PRESERVE    | PRESERVE      | —           | PRESERVE    | PRESERVE    | Density-comparison technique is the showcase model; dark step good                                                                          |
| Dialog / Overlay                                                             | INVESTIGATE | BLOCKED       | INVESTIGATE | INVESTIGATE | —           | Overlay surface uncaptured (09-BLOCKED); trap-cycling + SSR gaps (13) → capture open states Phase 02, tests Phase 06                        |
| Table (+gradebook, record-grid, table-filter)                                | REFINE      | REFINE        | —           | REWORK      | INVESTIGATE | No keyboard model observed (13); mobile needs interactive check (F-04); largest data-display risk → Phase 06 pilot                          |
| Calendar (shell + 6 views + event-editor)                                    | PRESERVE    | PRESERVE      | PRESERVE    | REFINE      | INVESTIGATE | Largest unit (45 specs), truncation good; drag-race + SSR gaps → Phase 08                                                                   |
| Chart Shell + 6 renderers                                                    | REFINE      | REFINE        | REFINE      | REWORK      | INVESTIGATE | Leaf dep, shell↔UI coupling decision; keyboard/SSR/motion gaps; D-02 → Phase 07                                                            |
| Rich Text Editor                                                             | PRESERVE    | REFINE        | PRESERVE    | PRESERVE    | INVESTIGATE | Strongest test area; toolbar density (F-05) → Phase 06                                                                                      |
| Navigation (tabs, stepper, pagination, breadcrumb, mega-menu, editable-tabs) | PRESERVE    | REFINE        | PRESERVE    | REFINE      | PRESERVE    | Mobile tab-strip truncation (F-02) → Phase 06/08                                                                                            |
| Interaction (popover, tooltip, dropdown, accordion, collapsibles, carousels) | PRESERVE    | REFINE        | REFINE      | REFINE      | PRESERVE    | Select-exit dependency on popover close path — unify in Phase 04 lab                                                                        |
| Feedback (toast, spinner, progress, skeleton, alert, loading-text)           | PRESERVE    | PRESERVE      | REFINE      | PRESERVE    | PRESERVE    | One hardcoded duration (toast spin 1s); no flashing loops observed                                                                          |
| Icon system                                                                  | REFINE      | REFINE        | —           | PRESERVE    | SIMPLIFY    | 226/181/182 vs "209" docs stale; 45 outline-only; no selective registry; `menu` animated location INVESTIGATE → Phase 05                    |
| Design tokens                                                                | PRESERVE    | REFINE        | —           | INVESTIGATE | —           | 1284 defs/603 names; families/solid-soft-border contracts solid; disabled-contrast + HC-matrix measurement → Phase 03                       |
| Motion system                                                                | REFINE      | —             | REFINE      | PRESERVE    | INVESTIGATE | 70/78 doubled guard; 8 calendar/form locals INVESTIGATE; Master Plan 80–640ms + spring are candidates only → Phase 04 lab                   |
| Services (theme, i18n, a11y, icon, export) + providers/core/testing          | PRESERVE    | —             | —           | —           | PRESERVE    | No cycles confirmed; phone-dep + bundle-cost notes → Phase 09                                                                               |
| Test suite                                                                   | REFINE      | —             | —           | —           | PRESERVE    | 90.13/83.05/92.82/92.50; branch margin 0.05pp; gaps in 13 → Phase 06–08                                                                     |

Legend: PRESERVE = keep as-is, reference for later phases. REFINE = good base, bounded polish. REWORK/REDESIGN reserved for table-keyboard, chart-a11y, dialog-overlay-evidence. SIMPLIFY items (C-01…C-10 in `06`) are scheduled, not applied.

## Resumo (pt-BR)

Nenhum componente exige reescrita. Preservar: botões, form-field, select/segmented (referências de motion), card, calendário, RTE, serviços. Refinar: tabela de props, densidade mobile, tokens. Retrabalhar com evidência: teclado da tabela, acessibilidade dos charts, estados abertos do dialog. Simplificações C-01…C-10 agendadas por fase, não aplicadas.
