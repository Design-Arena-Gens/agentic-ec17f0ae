# Aurora Support Agent

Aurora is an AI customer support co-pilot built with Next.js and Tailwind CSS. It turns raw customer requests into polished replies, CRM-ready notes, and follow-up playbooks, all in a single click.

## Features

- Chat-first workspace that mirrors modern support consoles
- Scenario + tone controls to steer responses per ticket
- Knowledge base snapshot UI to showcase enterprise context
- REST API route that calls OpenAI (with safe fallback when no key is present)
- Production-ready theming with glassmorphism and dark gradients

## Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to use the agent.

### Environment

| Variable          | Purpose                                      |
|-------------------|----------------------------------------------|
| `OPENAI_API_KEY`  | Required to enable live responses via OpenAI |

When the key is missing, the agent returns an on-brand deterministic draft so the UI remains interactive.

## Deployment

The project is optimised for Vercel. Build with `npm run build` or deploy directly by running:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-ec17f0ae
```

## Tech Stack

- Next.js App Router
- React 18 with client components
- Tailwind CSS
- OpenAI SDK
- Zod runtime validation
