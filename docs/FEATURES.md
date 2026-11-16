# pip.ops — feature and usage gallery

> **Historical prototype screenshots.** This gallery was captured before the cloud-backend upgrade. Current behavior is documented in the main README: records persist online, approvals create internal tasks, and AI mode awaits a hosted credential. The old demo/reset/localhost controls shown below no longer describe the live interface.

Screenshots captured from the hosted application. They use sample data and reflect the browser width at capture time. Demo reports are deterministic and do not make live AI calls. The app is already online: [open pip.ops](https://pip-operations-team.me-ed0430495.chatgpt.site). The hosted site currently has owner-only access.

## Dashboard

Start a question, use the refund template, inspect team availability, and see workflow totals.

![Dashboard](screenshots/01-dashboard.png)

## Create a workflow

Select **New workflow**, enter a question, then **Let's get to work**. The main dashboard prompt offers the same execution path.

![New workflow](screenshots/02-new-workflow.png)

## Investigation report and chart

Review period totals, changes by reason, source attribution, and proposed next steps. Refund counts are not refund rates; the app does not claim that an observed association proves causality.

![Investigation report](screenshots/03-investigation-report.png)

## Approval inbox

Inspect pending proposals and open the associated investigation before deciding. No external action is dispatched by this MVP.

![Approval inbox](screenshots/04-approval-inbox.png)

## Knowledge library

Browse the documents available to the workflow. Demo files remain in the browser.

![Knowledge library](screenshots/05-knowledge-library.png)

## Observability

Inspect agent names, tool identifiers, results, and latency fields. Demo timings are illustrative; backend runs measure elapsed time.

![Observability](screenshots/06-observability.png)

## Agent team

Review the supervisor and four specialists with their responsibilities and capabilities.

![Agent team](screenshots/07-agent-team.png)

## Agent details

Open an agent's detail dialog and start a task from it. Pip, Scout, Dot, Sage, and Clover each use this same interaction.

![Agent detail dialog](screenshots/08-agent-details.png)

## Workflow history

Open a previous investigation to revisit its report, trace, and action decisions.

![Workflow history](screenshots/09-workflow-history.png)

## Search and filter

Combine a workflow title search with **All runs**, **Needs approval**, or **Complete**.

![Workflow search and filter](screenshots/10-search-and-filter.png)

## Expanded trace

Expand a trace entry to inspect its tool output and timing. This example shows Dot's calculated refund totals.

![Expanded agent trace](screenshots/11-expanded-agent-trace.png)

## Export report

Select **Export report** to download the current investigation as JSON. The download event was verified; the screenshot shows the exporting interface, not the contents of the downloaded file.

![Report export interface](screenshots/12-report-export.png)

## Approve an action

Select **Approve** to record a decision. The action becomes approved and the run completes. No email or CRM modification occurs.

![Approved proposal](screenshots/13-approved-action.png)

## Reject an action and review history

Select **Reject** to decline a proposal. The decision history retains both approved and rejected entries. An empty inbox appears when no decisions remain pending.

![Rejection and decision history](screenshots/14-rejection-and-decision-history.png)

## Document preview

Select a filename to inspect its content before using it as evidence.

![Document preview](screenshots/15-document-preview.png)

## Upload a document

Use **Upload documents** for CSV, TXT, or Markdown files under 1 MB. This screenshot follows a successful upload of the included [sample CSV](../examples/refunds-demo.csv).

![Successful CSV upload](screenshots/16-document-upload.png)

## Remove a document

Use the trash control to remove a document from the browser-local library. This screenshot follows removal of the disposable CSV uploaded for this walkthrough.

![Document removal](screenshots/17-document-removal.png)

## Backend settings

Enter a deployed HTTPS API URL and your workspace token, then use **Test & connect**. This screen is captured with no credentials entered. A successful live connection was not tested. Localhost is just a development option; the frontend itself is already hosted online.

![Connection settings](screenshots/18-connection-settings.png)

## Reset confirmation

Select **Reset demo data** to review the confirmation, then confirm or cancel. This walkthrough cancelled the dialog and did not erase the workspace.

![Reset confirmation](screenshots/19-reset-confirmation.png)

## Export audit log

Select **Export audit log** to download the browser's workflow history as JSON. The download event was verified. The screenshot shows the export interface.

![Audit export](screenshots/20-audit-export.png)

## Verification boundaries

The gallery covers the implemented interface rather than implying that all enterprise capabilities are deployed. Live model calls, backend authentication success, PostgreSQL integration, and benchmark execution remain subject to the limitations in [VERIFICATION.md](../VERIFICATION.md). Settings and reset confirmation are documented without claiming a successful connection or destructive reset.
