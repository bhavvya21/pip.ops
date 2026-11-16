# pip.ops

**[Open pip.ops online](https://pip-operations-team.me-ed0430495.chatgpt.site)**

**[Current cloud screenshots](docs/CLOUD.md)** · **[Verification results](VERIFICATION.md)**

A hosted operations workspace with document retrieval, CSV analysis, resumable specialist workflows, human approvals, internal tasks, and audit history. React frontend and JavaScript API run together on Cloudflare Workers, with Cloudflare D1 persistence and Sites-managed ChatGPT sign-in. No localhost is required to use the app. The current Site is owner-private.

## Website screenshots

### Dashboard

![Dashboard](docs/cloud-screenshots/cloud-dashboard.png)

### Workspace metrics and specialist team

![Workspace metrics and specialist team](docs/cloud-screenshots/agent-team.png)

### Analysis report and workflow trace

![Analysis report and workflow trace](docs/cloud-screenshots/saved-report.png)

### Refund comparison chart

![Refund comparison chart](docs/cloud-screenshots/refund-chart.png)

### Source evidence and approved follow-up

![Source evidence and approved follow-up](docs/cloud-screenshots/source-evidence.png)

### Knowledge library

![Knowledge library](docs/cloud-screenshots/knowledge-library.png)

### Approvals and decision history

![Approvals and decision history](docs/cloud-screenshots/approval-history.png)

## What's functional

- **Cloud knowledge library:** upload, preview, select, and remove CSV/TXT/Markdown documents.
- **Data analysis:** real CSV parsing, numeric summaries, refund period comparisons, and ranked source excerpts. Only selected uploaded documents are used. No hidden sample-data fallback.
- **Workflow checkpoints:** each of five bounded specialist steps persists to D1. Resume incomplete or failed runs from their last saved step.
- **Human approvals:** approving a proposal creates an internal task atomically. Repeated approvals cannot create duplicate tasks; conflicting decisions are rejected.
- **Tasks:** view approved follow-ups, mark them done, reopen them, and revisit the source report.
- **Observability:** measured timings, tool outputs, retry/failure details, model token usage, and persisted audit events.
- **Exports:** downloadable report snapshots and audit JSON.
- **Authentication:** APIs require the platform's authenticated user identity; every record is scoped to that identity.

## Two analysis modes

**Data analysis** is available immediately, without model credentials. It executes retrieval and calculations on the server and reports factual summaries. It does not pretend to answer an arbitrary question semantically.

**AI investigation** uses the OpenAI Responses API for planning, research, policy interpretation, and final synthesis, while keeping numerical aggregation deterministic. It is disabled until `OPENAI_API_KEY` is configured as a hosted secret. The user chose to configure AI later; real provider calls are not yet verified. No automatic fallback to fake AI responses exists.

## Using the online app

1. Open **Knowledge** and upload your documents. Optional example documents are explicitly labeled and loaded only when requested.
2. Select **New workflow**, enter a question, choose a mode, and select up to 20 documents.
3. Review the report, measured traces, and retained evidence excerpts. If interrupted, open the workflow and select **Resume**.
4. Approve or reject the proposed internal follow-up. An approved proposal appears in **Tasks**.
5. Complete or reopen tasks, and export reports or audit history as needed.

CSV refund charts require `period,reason,count` with `previous` and `current` periods, a nonempty reason, and nonnegative integer counts. Other CSV schemas receive numeric column summaries. Counts do not imply rates or causality.

## Configure AI later

Set these values in the **Sites production runtime environment**, not in the browser, source code, or hosting manifest:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Required secret for AI mode |
| `PIP_MODEL` | Optional model identifier; default `gpt-4.1-mini` |
| `PIP_INPUT_USD_PER_MILLION` | Optional input-token price |
| `PIP_OUTPUT_USD_PER_MILLION` | Optional output-token price |

Redeploy a saved version after changing runtime values. Use the OpenAI Developers integration for secure credential provisioning. Settings checks whether the backend has a key without exposing it. AI mode sends selected evidence excerpts to OpenAI; review the selection before starting. Cost is shown as unknown until prices are configured.

## Architecture

```text
React UI ── same-origin /api ── Worker API
                               ├── Sites authenticated identity
                               ├── D1: documents, runs, actions, tasks, audit
                               └── bounded five-step orchestrator
                                    Pip → Scout → Dot → Sage → Clover
                                    optional OpenAI Responses calls
```

Each `POST /api/runs/:id/advance` executes one step. A persisted lease prevents concurrent advancement; successful steps checkpoint their outputs. Provider calls have bounded timeouts and retries. If the tab closes, reopen the run to resume; this is not an unattended job scheduler. Document snapshots remain in existing reports when the original library document is deleted.

## Source layout

- `src/main.jsx`, `src/style.css`: cloud-connected interface.
- `worker/api.js`: authenticated API, persisted orchestration, approvals/tasks, and optional model calls.
- `worker/analysis.js`: CSV parsing, aggregation, retrieval, and factual reports.
- `db/schema.ts`, `drizzle/`: versioned D1 schema and migrations.
- `scripts/build.mjs`: bundles frontend assets and API into a Worker module.
- `tests/hosted.test.js`: database-backed API tests using Node SQLite, plus a mocked AI provider.
- `backend/`: retained Python/FastAPI/LangGraph reference implementation from the earlier prototype. It is **not** the deployed backend.
- `docs/FEATURES.md`: historical prototype screenshot gallery, labeled as such.

## Build and test

Node.js 24 or later is required for the SQLite-backed tests.

```sh
npm ci
npm test
npm run build
```

The Worker artifact is `dist/server/index.js`. The source `.openai/hosting.json` identifies the Site and declares `d1: "DB"`. Sites applies the committed Drizzle migrations and provides the binding during publication. Never run ad-hoc table creation in request handlers. To change the schema:

```sh
npm run db:generate
```

Inspect the generated migration before publication; do not edit already-applied migration history. The portable GitHub ZIP omits the original hosting identity. To host independently, configure your own Worker, D1 binding, migrations, and trusted authentication boundary. Do not expose an origin that trusts arbitrary client-supplied identity headers.

## API

All routes are same-origin and require Sites-authenticated identity. Mutation routes enforce JSON input and reject cross-origin requests. No browser-held workspace API token is used.

| Route | Function |
| --- | --- |
| `GET /api/health` | Backend, database, and AI readiness |
| `GET, POST /api/documents` | List or upload documents |
| `GET, DELETE /api/documents/:id` | Preview or delete an owned document |
| `GET, POST /api/runs` | List or create workflows |
| `GET /api/runs/:id` | Read a workflow |
| `POST /api/runs/:id/advance` | Execute the next saved step |
| `GET /api/runs/:id/export` | Export including document snapshots |
| `POST /api/actions/:id` | Approve/reject; approval creates an internal task |
| `GET /api/tasks` | List tasks |
| `PATCH /api/tasks/:id` | Mark done or reopen |
| `GET /api/audit` | Latest 1,000 owned audit events |

## Limits and honest boundaries

50 documents per account; 200 KB per document; 20 documents / 800 KB per workflow; 30 workflows per rolling day; latest 200 workflows in the UI. Model context uses up to ten ranked excerpts, so long documents may be partially represented. Keyword retrieval is implemented; vector search is not.

The hosted app uses JavaScript orchestration and D1, not hosted Python/LangGraph/PostgreSQL. Email/CRM dispatch, arbitrary Python execution, enterprise SSO/RBAC, autonomous background jobs, and a production-scale document pipeline are not implemented. Approvals create **real internal tasks**, not external messages. The current owner-private deployment is a working small-workspace application, not a claim of enterprise certification.

See [VERIFICATION.md](VERIFICATION.md) for measured checks and [UPLOAD.md](UPLOAD.md) for Git repository instructions.

Implementation reference: [OpenAI Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create).
