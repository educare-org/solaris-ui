# 11 — Prioritized Backlog for Next Phases (Phase 01 output)

> Language: English (permanent planning artifact).
> Ordered by consumer impact × risk; cost = relative effort (S/M/L). Phase refs = Master Plan §§12.
> No work started — approval gate per phase required.

## P0 — Phase 02 inputs (brand/art-direction evidence)

1. Capture dialog open states (backdrop, surface, sheets, mobile) + approve/reject visual refs — M. (Unblocks 09-BLOCKED.)
2. Measure disabled-contrast pairings + high-contrast matrix for primary/warning families — S.
3. Table mobile interactive check (real device widths, touch targets) — S.

## P1 — Phase 03 (foundations)

4. Fix stale "209 icons" references after 226/181/182 recount — S.
5. Audit px-only rule (zoom/text-resize/reflow) before any unit change — M. (Candidate only.)
6. Extend consumer customization (typography palettes per Master Plan §3) behind approved extension points — L.

## P2 — Phase 04 (motion lab)

7. Human A/B: current Select/Segmented transitions vs candidate 80–640ms/spring profiles — M. (Candidates, not contracts.)
8. Unify select-exit/popover-close path + guard selector normalization — M. (C-group, low regression risk.)
9. Reduced-motion + interruption/cleanup matrix incl. toast spin hardcode — S.

## P3 — Phase 05 (icons)

10. Representative variant pilot (book-user, archives, chart-spline, eye, folder, mail, check) + human review of `icons-pilots-variants.html` — M.
11. Refine vs redraw vs unsupported triage for 45 outline-only icons — M.
12. Selective icon registry with verified tree-shaking + measured bundle delta — L.

## P4 — Phase 06 (component pilots)

13. Table keyboard model + behavioral tests — L. (Biggest a11y gap.)
14. Dialog focus-trap cycling + select-in-dialog + RTE toolbar density — M.
15. Locale/theme/zoom switching behavior tests (beyond single-en-US) — M.
16. Shared `translate()` + density/summary/tooltip-anchor helpers (C-01…C-10 quick wins) — S/M.

## P5 — Phase 07 (charts)

17. Shell-in-Charts vs shell-in-UI boundary decision (ADR) — M. (Blocks extraction.)
18. Chart keyboard nav + accessible descriptions + list-view parity; keep D-02 semantic — L.
19. Formatter memoization + sparkline density-fallback sign-off — S.

## P6 — Phase 08–09 (catalog + distribution)

20. Calendar drag-race + input adversarial/switch focus suites — M.
21. SSR/hydration baseline for table/calendar/charts/dialog — M.
22. Logical-boundary enforcement (charts-first secondary entry points) — L.

## Explicitly NOT scheduled

- No global rewrites; no line-count-driven refactors; no Sonar metric gaming; no snapshot auto-replacement; no package extraction before Phase 09; no new chart renderers before Phase 07 approval.

## Resumo (pt-BR)

Backlog em 6 blocos (fases 02–09), 22 itens priorizados por impacto×risco. Nada iniciado: cada fase exige gate de aprovação. Maiores riscos: teclado da tabela, acessibilidade dos charts, decisão de fronteira do Chart Shell. Nenhuma reescrita global.
