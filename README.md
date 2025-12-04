# BoundaryGuard — Your Autonomous Agent for Work‑Life Balance

BoundaryGuard is a data‑driven, autonomous assistant that monitors objective work signals and enforces boundaries to help teams avoid burnout. It calculates a real‑time Burnout Risk Score (BRS) from collaboration and calendar metadata (never message content), offers insights, and can defer non‑urgent notifications after hours.

- Primary color: Ocean Blue `#0072FF`
- Secondary color: Sky Blue `#00C6FF`
- Tone: Reassuring, Confident, Objective, Encouraging

## What is BRS?
BRS (Burnout Risk Score) is a 0–100 risk index derived from patterns such as after‑hours message ratio, meeting density, and break cadence. Lower is better. It updates in near real time using signals from Slack/Teams and Google/Outlook Calendar.

## Features
- BRS Gauge Demo: Interactive gauge with state changes and an Insights panel for leading indicators.
- Boundary Settings: 24‑hour Hard Stop (e.g., 18:00) with validation; simulates deferred after‑hours pings.
- Personalized Nudge: Triggers on high BRS or extended focus; tap to log “Break Taken.” Uses localStorage to keep an activity log.
- Hero Mini Dashboard: Sparkline and KPIs (burnout prevented %, breaks taken, minutes recovered) computed from demo interactions.
- Multi‑Page Content: Executive Summary, Problem, Results (How it works), Agents, Business, Pricing, Security, Contact, Report Hub.
- Security & Privacy: SSO via Auth0, secure API integrations, anonymization before aggregation.

## Tech Stack
- Plain HTML, CSS, JavaScript (no build step)
- Relative links (compatible with GitHub Pages)
- Netlify ready (headers/CSP in `netlify.toml`)

## Local Development
Option A: Node http-server
```bash
npx http-server -c-1 -p 5173 .
```
Then open http://127.0.0.1:5173

Option B: Python
```bash
# Python 3
python -m http.server 5173
```

## Project Structure
```
site/
  index.html                # Home (BRS gauge, hero dashboard)
  agents.html               # Multi‑Agent system
  business.html             # Business model
  contact.html              # Request a demo form (Netlify Forms compatible)
  executive-summary.html    # Executive summary
  pricing.html              # Monthly & annual pricing (15% yearly discount)
  problem.html              # Problem statement
  report.html               # Report hub
  results.html              # “How it works” (expanded, user‑friendly)
  security.html             # Security & privacy (SSO via Auth0)
  styles.css                # Theme, layout, components
  app.js                    # Interactions, gauge, nudge, KPIs
  favicon.svg, og.svg       # Brand assets
  netlify.toml              # Security headers & deploy config
```

## Deployment
### GitHub Pages
- This repo uses relative links so you can enable Pages on the `main` branch.
- In GitHub: Settings → Pages → Deploy from a branch → Branch: `main` → `/` root.

### Netlify
- Drag‑and‑drop the `site/` folder in the Netlify UI, or connect the GitHub repo.
- Build command: none
- Publish directory: `site` (if the repo root includes more than the `site/` folder). If the repo root is `site/`, use `/`.
- Security headers are applied from `netlify.toml`.

## Integrations (for production)
- Authentication: SSO via Auth0 (OAuth). Do not hardcode secrets in client code.
- Data sources: Slack/Teams (metadata), Google/Outlook Calendar, HRIS. Ensure enterprise consent and privacy reviews.
- Privacy: Collect metadata only; anonymize individuals before storage/aggregation for HR analytics.

## Accessibility
- High‑contrast, keyboard focus styles, and semantic landmarks. Continue WCAG improvements as you iterate.

## License
Specify the license you prefer (e.g., MIT) and add a LICENSE file.

## Maintainer
- Shane Dodson (Sdodson2022)
