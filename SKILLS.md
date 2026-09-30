# Project skills and work guides

These are project documentation workflows and team competency guidelines. They are not automatically installed tools or claims that a skill has been activated. The root SKILL.md is the portable entry point.

| Skill / competency | Read first | Expected output |
| --- | --- | --- |
| Product and game analysis | PRD, decisions, game rules | Approved requirement/rule delta with acceptance tests |
| MERN backend | Architecture, database, API, security | Validated transactional services and endpoints |
| Realtime synchronization | Game rules, realtime | Role-safe snapshots, version reconciliation and reconnect handling |
| React UI implementation | Frontend, screens, components | Responsive real-data screens covering all states |
| Poster-based design | Source analysis, tokens, motion/assets | Recognizable theme with readable low-motion UI |
| Integrity testing | Testing, database | Race/retry/ledger test evidence |
| Accessibility review | Components, accessibility, screens | Keyboard/screen-reader/zoom findings and fixes |
| Event operations | Operations, risks, handoff | Rehearsal record, backup restore and host runbook |

## Workflow files

- [Backend implementation guide](skills/BACKEND-WORKFLOW.md)
- [Frontend and design guide](skills/FRONTEND-WORKFLOW.md)
- [QA and event-readiness guide](skills/QA-WORKFLOW.md)

## Team allocation

If working alone, complete one vertical slice before expanding features. If several people work together, agree shared contracts first and assign clear feature ownership. Code review must examine hidden correctness leaks and scoring races as carefully as UI appearance. No delegation or external communication is automatically authorized by this document.
