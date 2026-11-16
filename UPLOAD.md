# Upload pip.ops to your own Git repository

Suggested repository name: `pip.ops`.

Suggested description: `An AI operations workspace with specialist agents, evidence-backed reports, human approvals, and observable workflows. React + FastAPI + LangGraph.`

## Upload the files

1. Extract `pip.ops-github-ready.zip`.
2. Create an empty repository in your Git hosting account, with your preferred visibility.
3. Upload the **contents** of the extracted `pip.ops` folder, keeping `README.md` at the repository root. Preserve the `docs/screenshots` folder so README images render correctly.
4. Include `.gitignore` and `.env.example`. Never upload a real `.env` file or API keys.

Upload the extracted source files, not just the ZIP, if you want a browsable repository and rendered README.

## Alternatively, push with Git

Run these commands from inside the extracted `pip.ops` folder. Replace the remote URL with the one for your new empty repository:

```sh
git init
git add .
git commit -m "Add pip.ops AI operations platform and usage screenshots"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pip.ops.git
git push -u origin main
```

Authenticate through your hosting provider's normal sign-in flow. Do not put a token into a committed file or remote URL.

## Package contents

- React/Vite source and npm lockfile
- Hosted JavaScript Worker backend, D1 migrations, and optional model integration
- Retained FastAPI/LangGraph reference implementation (not the deployed backend)
- Frontend and backend tests, benchmark runner
- Five current cloud screenshots and twenty clearly labeled historical prototype screenshots
- Setup guide and transparent verification/feature limitations

The upload ZIP excludes local `.git` history, dependency folders, caches, generated builds, local databases, and the original Sites hosting identity. It is ready for an independent repository. No license is selected on your behalf; add your preferred license if you intend to grant reuse rights.
