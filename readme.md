## NUST FAQ BOT

**NUST FAQ BOT** is an AI assistant that answers **NUST (Pakistan) admissions and student FAQ** questions. It’s designed to respond quickly and consistently using an **offline RAG (Retrieval-Augmented Generation)** backend so answers come from your curated admissions knowledge base instead of guesswork.

## Supported channels

This bot is currently routed to work on:

- **WhatsApp**
- **Discord**

## NUST admissions backend tool (`extensions/nust-admissions/`)

The admissions knowledge integration lives in `extensions/nust-admissions/` as an OpenClaw plugin:

- **Plugin ID**: `nust-admissions`
- **Tool exposed to the agent**: `nust_admissions_lookup`
- **Purpose**: Answer NUST admissions questions (NET test, fees, hostel, scholarships, departments, merit/cutoffs, application process, documents, contacts), including **English / Urdu / mixed** queries.
- **How it works (high-level)**: the plugin calls a local HTTP service at `http://127.0.0.1:8765/ask` and returns:
  - an answer
  - sources (if available)
  - a confidence signal (and a “low confidence” warning when applicable)

## Why OpenClaw?

OpenClaw is the gateway that makes this project practical to run and maintain:

- **Session management (brief)**: OpenClaw maintains conversation state per sender (and can scope DMs per channel peer), so each user gets a coherent, ongoing thread instead of “stateless” replies.
- **Multiple channels**: one gateway can connect **WhatsApp + Discord** (and more), while routing each channel/account to the right agent.

Learn more in the official docs: [OpenClaw documentation](https://docs.openclaw.ai/).

## Setup

### Prerequisites

- **Node.js**: OpenClaw recommends Node 24 (or Node 22 LTS `22.14+`). See the docs for the latest guidance: [OpenClaw documentation](https://docs.openclaw.ai/).
- **An LLM provider**: e.g. local Ollama or a hosted provider (configured via OpenClaw).

### 1) Clone this repo

```bash
git clone <YOUR_REPO_URL>
cd Nust_faq_bot
```

### 2) Install OpenClaw

Install the OpenClaw CLI globally:

```bash
npm install -g openclaw@latest
```

Run onboarding (this sets up the local gateway/service):

```bash
openclaw onboard --install-daemon
```

Open the dashboard:

```bash
openclaw dashboard
```

### 3) Create the agent in OpenClaw

Create an agent for this bot (example: `nust_faq`) in the OpenClaw dashboard or config.

### 4) Replace the agent workspace with `workspace-nust_faq`

This repo includes a ready-to-use workspace bundle at `workspace-nust_faq/`.

- Locate your agent’s workspace directory (OpenClaw stores workspaces under something like `~/.openclaw/workspace-<agentId>` on most setups).
- Replace/copy the contents from `workspace-nust_faq/` into that agent workspace directory.

This workspace includes `AGENTS.md`, tool usage guidance, and skill configuration aligned to the admissions tool.

### 5) Configure routing + plugins in `openclaw.json`

Configure the gateway in `openclaw.json` (this repo includes an example at `.openclaw/openclaw.json`).

At a minimum you’ll typically configure:

- **Agent definition**: the `nust_faq` agent with its workspace path and allowed tools (including `nust_admissions_lookup`)
- **Bindings / routing**: route WhatsApp and/or Discord traffic to the `nust_faq` agent
- **Plugins**: enable the `nust-admissions` plugin so the tool is available

Full configuration details and channel setup steps are in the official docs: [OpenClaw documentation](https://docs.openclaw.ai/).

### Security note

Do **not** commit secrets (API keys, Discord tokens, gateway auth tokens) into git. Keep them in your local `openclaw.json` / environment, and rotate them if they ever leak.

## Developer

**Ammer Saeed** — **BESE 14-B**
