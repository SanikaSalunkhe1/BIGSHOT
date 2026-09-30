# Source register

## User-provided sources

- `Technitude_Big_Shot_Tech_Workflow.pdf`: eight-page game workflow; text extracted and core rules page visually reviewed. Page references appear in source analysis and traceability.
- `Techinitude.png`: visually reviewed in full; source of palette/mood/composition and Digital Apocalypse theme. Original sources are copied unchanged into `references/` in the download bundle.

## Official technical references checked 30 September 2026

- [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/): transactional deployment prerequisites. The proposed database uses a replica set rather than standalone mode.
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/): multi-document consistency context.
- [Socket.IO delivery guarantees](https://socket.io/docs/v4/delivery-guarantees/): default delivery is at most once; application retry/acknowledgement and persistence design remains necessary.
- [Socket.IO connection state recovery](https://socket.io/docs/v4/connection-state-recovery/): recovery may fail; full synchronization fallback remains required and adapter compatibility must be checked.
- [Express production security](https://expressjs.com/en/advanced/best-practice-security/): production security guidance relevant to TLS, headers and credential protection.
- [React creating an app](https://react.dev/learn/creating-a-react-app): current React setup context. The Vite SPA + Express split is a project-specific architecture decision for this MERN brief.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): normative accessibility target.
- [W3C contrast minimum](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum): text contrast thresholds.
- [W3C pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide): motion/auto-update considerations.
- [W3C animation from interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions): reduced nonessential motion; distinguish extra comfort measures from AA claims.

## Interpretation

Architecture, timings, tokens, fonts, budgets, endpoint names, retention periods and estimates are original proposed decisions tailored to this project. Sources do not endorse this particular product or prove its future compliance/performance. Recheck library/provider compatibility and security guidance when selecting actual versions. No implementation tests were run because this deliverable is a documentation pack.
