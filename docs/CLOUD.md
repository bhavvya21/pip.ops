# pip.ops — hosted backend

The current app runs at [the online pip.ops URL](https://pip-operations-team.me-ed0430495.chatgpt.site). The frontend and API share this origin, with signed-in identity and Cloudflare D1 storage.

## Connected workspace

![Cloud dashboard](cloud-screenshots/cloud-dashboard.png)

## Saved calculation and evidence

This verification run analyzes an explicitly uploaded sample CSV. The workflow outputs are calculated on the server, not replayed from the old demo.

![Saved report](cloud-screenshots/saved-report.png)

## Approval creates a task

The task was approved, marked done, and then observed again after a full page refresh.

![Persisted task](cloud-screenshots/tasks-persisted.png)

## Persisted audit history

Upload, workflow steps, approval, and task updates are recorded in the online database. Very short synchronous steps can display zero milliseconds at the hosted clock's resolution; demo latency constants are not used.

![Audit events](cloud-screenshots/audit-events.png)

## Backend and AI status

The backend is connected. AI is intentionally not configured yet, per the user's instruction. Data analysis is available immediately; AI investigation becomes available after a hosted model secret is configured and deployed.

![Backend settings](cloud-screenshots/backend-settings.png)
