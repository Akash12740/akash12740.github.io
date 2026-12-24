# Project progress
## Goal
Career Autopilot: discovery, matching, tailored application materials, tracking, Gmail and authorized portal workflows.
## Completed
- Local career workspace in admin dashboard, with profile, manual opportunity intake, keyword ranking, duplicate URL prevention, stages, notes, activity log and JSON export.
- Portal search shortcuts; application draft and resume bullet ordering from verified input.
- Main Agent career matching and pipeline report specialists.
- Roadmap, tasks, architecture, issues, changelog and next steps documented.
## Verification
JavaScript syntax checks passed for career workspace, admin, agent system and control center. Local isolated tests passed for keyword matching, duplicate rejection, report and draft generation. No full browser or live deployment verification.
## Remaining
- Automated discovery, verification and target of 100 relevant opportunities.
- Private backend, secure team authentication, persistent jobs and scheduling.
- Website Gmail OAuth, inbox processing, sending, followups and portal integrations with submission receipts.
- Research, scam and salary analysis, interview and portfolio support; end-to-end tests.
## Decisions and blockers
Static GitHub Pages cannot securely hold secrets or enforce authorization. ChatGPT Gmail connector is connected separately; it does not authorize the website. Gmail search found job-related mail from Shine, foundit, TimesJobs, Jooble and Naukri; these are leads, not proof of portal account access. No emails sent or applications submitted. Do not commit private mailbox data or credentials.
## Next step
Provision private backend and OAuth credentials outside the repository, then implement authenticated server-side adapters and durable queue. See NEXT_STEPS.md and TASKS.md. Resume from this checkpoint after interruption.

## Follow-up milestone: public discovery feed
- Added scheduled GitHub Actions refresh of Remote OK public feed every six hours, with manual dispatch, normalization and deduplication.
- Career workspace loads published feed, ranks up to 100 entries and allows saving selected postings. Source attribution and original links retained.
- Added Node normalization tests; browser and workflow execution not yet verified. Initial feed is empty until workflow runs. GitHub Actions must be enabled and permitted to write; scheduled runs are not guaranteed. Pages deployment may require a separate workflow trigger when commits use GITHUB_TOKEN.
- No portal login, automatic submission, Gmail sending or private backend implemented. No guarantee of 100 suitable jobs.
- Next: run workflow, verify published feed and deployment; implement private backend and authorized integrations as documented.

## Career specialist milestone
- Added five deterministic specialists: research warning signals, application readiness, interview preparation, follow-up drafts and pipeline analytics.
- Main Agent routes career commands to these specialists; reports are available in the career specialist desk and execution history.
- Added regression tests and a GitHub Actions test workflow. Workflow results and live deployment have not yet been verified.
- Warning signals are heuristics, not independent company verification. Drafts do not send messages.
## Outstanding external dependencies
The static site cannot provide private shared accounts, durable server-side jobs, Gmail authorization or portal submission. These require a separately provisioned backend and authorized integrations. No credentials or private mailbox contents should be committed. The complete roadmap remains incomplete until these are provisioned and tested.
