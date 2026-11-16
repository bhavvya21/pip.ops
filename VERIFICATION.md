# Verification — hosted backend upgrade

Verified on 16 November 2026.

## Passed

- Production frontend + Worker build.
- **8 automated tests**, including database-backed hosted API tests, authorization isolation, CSV edge cases, zero baselines, checkpoint preservation, execution leases, immutable decisions, idempotent task creation, task ownership, deletion with retained report evidence, and mocked AI provider token accounting.
- Native Sites publication succeeded with the D1 schema migration.
- Signed-in browser successfully connected to the hosted API and database.
- Uploaded `refunds-demo.csv` through the website and observed it saved online.
- Ran a real five-step hosted data-analysis workflow against that uploaded CSV: 54 previous refunds, 88 current refunds, +63%.
- Approved the proposal and verified that a real internal task was created.
- Marked the task done, refreshed the website, and verified that task state and the source report persisted.
- Downloaded the saved report through the hosted export route.
- Verified persisted audit entries for upload, workflow creation, each completed step, approval, and task completion.
- Confirmed Settings shows Cloudflare D1 connected and AI **Not configured**.

The verification workflow is clearly named `Verification: analyze refund trends from the uploaded sample CSV`; its follow-up task is marked done. It uses sample content explicitly uploaded for testing, not an automatic fallback or simulated run.

## Deliberately not verified yet

- Real OpenAI calls: the user chose to configure the AI credential later. The provider protocol is tested with a mock, not billed API calls.
- Email/CRM dispatch: not connected. Approval executes internal task creation only.
- Legacy Python/FastAPI/LangGraph runtime: retained as a reference, not deployed. Its earlier Windows `xxhash` restriction does not apply to the hosted JavaScript backend.
- Enterprise load, cross-region latency, unattended execution, and production-scale benchmarks.

The browser keeps no application records in local storage in the hosted version. The previous prototype's local data is left untouched and is not silently imported into the cloud database.

See [cloud screenshots](docs/CLOUD.md) for the deployed workflow and settings.
