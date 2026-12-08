---
'@educarehq/solaris-ui': patch
---

fix(rich-text-editor): close stored-XSS bypass in HTML sanitization

Replace the regex-based HTML filter with a shared structural content policy (DOMPurify allowlist over an inert template): unquoted event handlers, SVG/MathML, unsafe URL schemes and arbitrary styles no longer reach the editor DOM, committed values or emitted HTML. External paste and drop are sanitized before insertion, the read-only view reuses the same policy, and SSR keeps failing closed. Adds `dompurify` as a library runtime dependency.
