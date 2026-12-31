# JN Labs — Jamal Nadeem's Portfolio

An interactive portfolio showcasing my work in AI automation, full-stack development, and software architecture. Built with Next.js and TypeScript, with a terminal-inspired interface and technical case studies.

[Live portfolio](https://jamalnadeem.com/) · [Download résumé](https://jamalnadeem.com/Jamal_Nadeem_Resume.pdf) · [Case studies](https://jamalnadeem.com/case-studies) · [Execution logs](https://jamalnadeem.com/logs)

## What you'll find

- Project showcases, professional experience, and technical skills. I lead the CRM & Agentic AI department at EditVista Ltd and have built 200+ production automations.
- CodeSprint, an AI-powered coding practice and learning platform that our team built, won first place at National Idea Bank IV (ASPIRE Pakistan, 2026). [Project](https://code-sprint.com/) · [Source](https://github.com/CodeSprint-ai/Code-Sprint) · [Research paper](https://www.thesesjournal.com/index.php/1/article/view/3184).
- Technical case studies with architectural breakdowns, share links, and downloadable PDF briefings.
- A simulated terminal (Ctrl + backtick), global command palette (Ctrl/Cmd + K), keyboard navigation, and animated UI.
- Markdown-backed execution logs, public GitHub activity feed, and a contact form powered by Web3Forms.

The terminal and CPU/RAM/latency gauges are visual simulations, not actual shell access or infrastructure monitoring. The activity feed uses public GitHub events when available; if the request fails or returns no usable events, it shows an unavailable or empty state instead of inventing activity. Event timestamps include their UTC date and time. The displayed GitHub commit reflects the latest `main` commit, not independently verified deployment status.

## Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript 5 |
| UI | Tailwind CSS 4, Framer Motion, Lucide React |
| Content | Local Markdown, typed case study data |
| PDF exports | jsPDF (case studies), Python/ReportLab (résumé) |
| Testing | Playwright, ESLint |
| Deployment | Vercel, Vercel Analytics and Speed Insights |

## Getting started

Use [Node.js 20.9 or newer](https://nextjs.org/docs/app/getting-started/installation) and npm. The repository includes `package-lock.json` for reproducible installs.

```bash
git clone https://github.com/beginnercodee/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Visit `http://localhost:3000`.

No database is required for the portfolio. GitHub public API requests and the location lookup at ipapi.co depend on internet access and may fall back when blocked or rate-limited. The contact form sends submitted information to Web3Forms; if you fork this project, replace the form's public access key in `src/components/Contact.tsx` with your own configuration. Do not test against the owner's live inbox. Never place private API credentials in browser code or commit local environment files.

## How the application fits together

```mermaid
flowchart LR
    A["Next.js pages"] --> B["Homepage sections and client overlays"]
    A --> C["Case study pages / typed data"]
    A --> D["Execution logs / local Markdown"]
    D --> E["GET /api/logs"]
    E --> F["Command palette and terminal"]
    B --> G["GitHub public API / IP lookup"]
    B --> H["Web3Forms contact submission"]
    C --> I["jsPDF case study download"]
    J["public/resume.md"] --> K["ReportLab build script"]
    K --> L["Static résumé PDF"]
```

The site has no application database or login. Case studies and logs are maintained as content in the repository, while the public GitHub feed and form are optional external integrations.

## Project structure

```text
src/
  app/                     # App Router pages, metadata, API routes
    api/logs/              # JSON endpoint for execution logs
    case-studies/          # Case study pages and routes
    logs/                  # Log index and individual articles
  components/              # Homepage sections and client overlays
    animations/            # Canvas and motion utilities
  data/caseStudies.ts      # Case study source data
  lib/blog.ts              # Markdown frontmatter and content utilities
content/logs/              # Markdown articles
public/                    # Assets and résumé source/PDF
scripts/generate_resume.py # One-page résumé generator
tests/portfolio.spec.ts    # Core end-to-end tests
tests/resume.spec.ts       # Résumé and project-content consistency tests
```

## Development and verification

```bash
npm run lint
npm run build
npx playwright install chromium webkit
npx playwright test
```

Use `npm run start` after a successful build to preview production locally. Playwright starts a local development server and defines desktop Chromium and iPhone Safari/WebKit projects. The test files cover the homepage, scrolling, telemetry, GitHub feed, mocked contact form, case study navigation/PDF download, résumé links and served file bytes, and consistent award/project information across the site and terminal. The contact test intercepts network submissions to avoid real emails. The public GitHub activity tests mock a real event shape, an API rate-limit response, and an empty response.

## Maintenance

- Update professional experience and selected works in the relevant components under `src/components/`, and align terminal summaries when changing skills or projects.
- Add execution logs to `content/logs/` using the existing frontmatter pattern. The sitemap includes the available logs and case-study routes.
- Change case studies in `src/data/caseStudies.ts`; check rendering and PDF exports.
- Update `public/resume.md`, then regenerate `public/Jamal_Nadeem_Resume.pdf` with Python, ReportLab, and Carlito fonts:

```bash
python -m pip install reportlab
python scripts/generate_resume.py
```

Set `CARLITO_DIR` if fonts are installed in a nonstandard directory. The script checks the one-page limit; review the generated PDF visually, and cross-check homepage copy, terminal CV/project summaries, and actual project repositories before publishing. The public `/resume.pdf` redirect points to the stable PDF filename.

- Run lint, build, and E2E checks before code releases. Review `npm audit` reports separately; avoid uncontrolled dependency upgrades.
- Production is hosted on Vercel at [jamalnadeem.com](https://jamalnadeem.com/). Verify deployment status in Vercel and check the live site after a release.

## Author and license

Jamal Nadeem · [GitHub](https://github.com/beginnercodee) · [LinkedIn](https://www.linkedin.com/in/jamal-nadeem/)

The source code is licensed under the [MIT License](LICENSE). Replace personal content, résumé, contact configuration, and profile imagery before reusing the application.
