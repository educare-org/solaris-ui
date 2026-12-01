# 06 — Color Direction: Carbon Candidates & Representative Contrast

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §§10.1–10.3. ALL values below are Master Plan / kit CANDIDATES, not tokens. No production token is created or changed by this artifact.

## 1. Direction restated (Carbon, from Master Plan §3 + kit)

Achromatic foundations, restrained surfaces, controlled contrast; Solaris Blue as the single institutional accent; expressive, mutually distinguishable semantic colors; dedicated chart palettes. Blue is NOT the default for every interactive element — utility actions stay neutral; primary emphasis is reserved for meaningful actions, links, selection, and accessible focus where suitable.

## 2. Candidate values under evaluation

- Foundations (light): page `#FFFFFF`, surface `#FAFAFA`, subtle `#F4F4F4`, structural border `#DEDEDE`.
- Foundations (dark): page `#0A0A0A`, surface `#121212`, subtle `#191919`, structural border `#292929`.
- Institutional accent: primary `#4463E0`, hover `#3956D0`, active `#3048B9`, on-solid `#FFFFFF`, luminous (dark contexts) `#597BFA`.
- Brand inks (kit `brand.json`, asset colors — not component tokens): `#171717` on light, `#F5F5F5` on dark.

## 3. Measured contrast (WCAG relative luminance, computed 2026-12-01 via sRGB formula)

| Pairing                                                               | Ratio         | AA normal (4.5)  | AA large / non-text (3.0) | Reading                                                                                                                 |
| --------------------------------------------------------------------- | ------------- | ---------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Brand ink `#171717` on `#FFFFFF`                                      | 17.93         | PASS             | PASS                      | Monochrome identity is exemplary                                                                                        |
| Brand ink `#F5F5F5` on `#0A0A0A`                                      | 18.16         | PASS             | PASS                      | Dark identity exemplary                                                                                                 |
| Ink on light surface/subtle (`#FAFAFA`/`#F4F4F4`)                     | 17.18 / 16.30 | PASS             | PASS                      | Surface steps cost almost no contrast                                                                                   |
| Ink on dark surface/subtle (`#121212`/`#191919`)                      | 17.18 / 16.13 | PASS             | PASS                      | Same on dark                                                                                                            |
| `#FFFFFF` on primary `#4463E0`                                        | 5.11          | PASS             | PASS                      | Solid-button white text passes (verify real token, not just candidate)                                                  |
| `#FFFFFF` on hover `#3956D0` / active `#3048B9`                       | 6.15 / 7.63   | PASS             | PASS                      | State darkening improves contrast — good direction                                                                      |
| Primary `#4463E0` as text on `#FFFFFF`                                | 5.11          | PASS             | PASS                      | Candidate link/focus blue passes as text                                                                                |
| Dark-mode accent `#6687FF` on `#0A0A0A` (chart categorical candidate) | 6.10          | PASS             | PASS                      | Dark accent viable for text use too                                                                                     |
| Luminous `#597BFA` on `#0A0A0A`                                       | 5.32          | PASS             | PASS                      | Luminous brand candidate passes on dark                                                                                 |
| Structural border `#DEDEDE` on `#FFFFFF`                              | 1.35          | n/a (decorative) | n/a                       | Borders are NOT text contrast — flagged: strong interactive boundaries must be validated independently (Master Plan §3) |
| Structural border `#292929` on `#0A0A0A`                              | 1.36          | n/a              | n/a                       | Same on dark                                                                                                            |

## 4. Semantic-separation proposal (roles, no values frozen)

Background / Surface / Elevated surface / Border / Foreground / Muted foreground / Primary / Primary-foreground / Semantic accents (preserved families) / Focus / Selection. Key rules carried forward: (a) focus and selection keep dedicated, always-visible treatments independent of the accent fill; (b) semantic feedback keeps the preserved family/state contracts (solid/soft/border/foreground/on-solid); (c) chart palettes stay separate from feedback (categorical/sequential/diverging tokens, Phase 07); (d) disabled = existing `opacity-50` mechanism (`--solaris-opacity-50` on button/input/textarea/icon-button) — NOT a separate color ramp, so disabled-legibility measurement must use blended rendered values (next round, with real tokens + high-contrast themes).

## 5. What is NOT claimed

No WCAG-conformance claim is made from this candidate sample. High-contrast / high-contrast-dark themes, real token pairings (primary/warning soft/border states — the known audit targets), disabled-blended values, and large-text vs. non-text adjudication belong to the applied round (§10.3 full matrix) feeding Phase 03. The structural-border flag (1.35/1.36) is a readability observation, not a violation.

## 6. Next step for color

In-context application studies (§10.2: dense UI, forms, tables, dashboards, navigation, docs, interactive states, overlapping surfaces) with real Geist + candidate foundations, then the full contrast matrix with real tokens, then Phase-03 token recommendations (§18). Backlog P0 item 2 (disabled-contrast + HC matrix, primary/warning) is the natural continuation.

## Resumo (pt-BR)

Direção Carbon reafirmada com candidatos do Master Plan + tintas da marca. Contrastes representativos medidos: identidade ~18:1, primária/branco 5.11:1, estados hover/active melhoram contraste. Bordas estruturais (~1.35) sinalizadas como decorativas — limites interativos fortes exigem validação própria. Sem alegação de conformidade; matriz completa com tokens reais fica para a próxima rodada.
