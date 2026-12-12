# AGENT STACK 48 — High-Impact Tech Stack Variants

For a 48-hour hackathon like **AGENT STACK 48**, the winning rule is **zero boilerplate, maximum visible impact**. Instead of building chat threads, streaming parsers, OAuth flows, or sandboxes from raw primitives, pick a **batteries-included stack variant** where UI, streaming, tool calls, and observability work out of the box.

---

## Part 1: Complete High-Impact Stack Variants (End-to-End Blueprints)

### Variant 1: The "Generative UI" TypeScript Stack *(Highest Visual Impact — Track 1)*
Best when you want judges to see rich interactive cards, live reasoning traces, and tool-result widgets instead of plain chat bubbles.
* **UI & Streaming:** Next.js + **Vercel AI SDK** (`useChat` / tool parts) + **Vercel AI Elements** (drop-in streaming messages, reasoning panels, tool cards, prompt inputs—built over shadcn so you don't hand-roll chat UI).
* **Agent Engine:** Vercel AI SDK multi-step agent loop **or** **Mastra** (TypeScript agents, workflows, memory, MCP client).
* **Tools & Data:** MCP servers + **Composio** (instant OAuth to GitHub/Slack/Gmail/Notion) or **Firecrawl / Exa / Tavily**.
* **Backend / State:** **Convex** (real-time reactive DB with built-in AI agent components) or **Supabase**.
* **Deploy:** Vercel (1-click deploy).

### Variant 2: The "Agentic Workspace & Human-in-the-Loop" Stack *(AG-UI Standard — Track 1)*
Best for vertical workflow agents (compliance, ops, research, finance) where the agent manipulates a live canvas/table/document and pauses for human approval.
* **UI & Agent Protocol:** **CopilotKit** (shared app state, Generative UI, Human-in-the-Loop approval modals via the **AG-UI** protocol) or **assistant-ui** (drop-in ChatGPT/Claude-grade frontend runtime).
* **Agent Engine:** **PydanticAI** (Python, native AG-UI support, strict typed outputs), **Mastra** (TS, native AG-UI), or **LangGraph** (native AG-UI).
* **Tools:** **FastMCP** (Python) or TypeScript MCP SDK.
* **Why juries love it:** Instantly passes the *"Anti-Chatbot Test"* because the agent visibly edits UI state and asks confirmation before risky actions.

### Variant 3: The "Pure Python Speedrun" Stack *(Fastest Backend-Heavy Build — Track 1)*
Best for Python/ML developers who want 90% of their 48 hours spent on agent intelligence, domain accuracy, and data pipelines—zero React debugging.
* **UI (Drop-in Python):** **Chainlit** (purpose-built for agents: step-by-step tool traces, file uploads, inline elements, auth out of the box) or **Gradio 5** (instant interactive UI + built-in MCP server export) or **Streamlit**.
* **Agent Engine:** **PydanticAI** (cleanest typed agents), **Agno** (ultra-fast multi-agent + built-in Agent UI), **Google ADK** (includes built-in Dev Web UI with trace inspector), **OpenAI Agents SDK**, or **CrewAI**.
* **Tools & Memory:** **FastMCP** + **Mem0** (drop-in persistent memory).
* **Deploy:** Railway, Fly.io, Hugging Face Spaces, or Modal.

### Variant 4: The "Track 2 Standalone Tool / MCP Server" Stack *(Tools & Toolkits Track)*
Best for **Track 2** where you ship an MCP server, SDK, connector, or agent infrastructure rather than a full vertical app.
* **MCP Server Framework:** **FastMCP** (Python—turns decorated functions into a full MCP server in minutes) or **Official `@modelcontextprotocol/sdk` / `xmcp`** (TypeScript).
* **Hosting (Remote MCP):** **Cloudflare Workers** (remote streamable HTTP MCP with built-in OAuth support) or **Smithery / Railway**.
* **Discovery & Partner Synergy:** Register/integrate with **Wellknown** *(Hackathon Sponsor — eligible for Wellknown Prize)* so live agents can discover and verify your MCP/tool.
* **Proof-of-Consumption Demo:** Pair your MCP/SDK with **MCP Inspector** + a lightweight **Vercel AI SDK** or **Claude Desktop / Cursor** live demo video showing an actual agent calling your tool end-to-end.

### Variant 5: The "Autonomous Code & Browser Execution" Stack *(High Wow-Factor + Sponsor Prizes)*
Best for agents that write/run code, analyze datasets, test repos, or automate live websites safely.
* **Execution Sandbox:** **Sandcovery** *(Hackathon Partner — $500 Sponsor Prize)* or **BoxLite** *(Hackathon Partner)*, or **E2B / Daytona / Modal** if you need extra cloud compute.
* **Browser Automation:** **Browserbase + Stagehand** (AI-native browser actions/extraction without brittle CSS selectors) or **Playwright MCP**.
* **Agent Runtime:** **Claude Agent SDK**, **OpenAI Agents SDK**, **Vercel AI SDK**, or **PydanticAI**.
* **UI:** **Vercel AI Elements** or **CopilotKit** streaming live terminal output, generated artifacts, or embedded sandbox preview iframes.

### Variant 6: The "Rapid UI + SaaS Integration" Stack *(Solo Builder / Ultra-Fast MVP)*
Best when you want an instant polished frontend and hundreds of real-world integrations without writing auth or CSS from scratch.
* **Instant UI Generation:** **Native.Builder** *(Hackathon Partner — 50 free credits)*, **v0**, or **Lovable** to scaffold the entire frontend in hour 1, then wire it to your backend API/Vercel AI SDK.
* **Integrations / Orchestration:** **Composio** or **Arcade.dev** (managed OAuth + ready-made agent tools for Gmail, Slack, Jira, Linear, GitHub, HubSpot) + optional **n8n / Dify / Langflow** for rapid workflow glue.

---

## Part 2: Mix-and-Match High-Leverage Layer Menu

Use this table to swap any layer without dropping down to low-level primitives:

| Layer | High-Leverage Drop-In Tools (Skip Raw Primitives) | Best Used For |
| :--- | :--- | :--- |
| **Agent Frontend / UI** | **Vercel AI Elements**, **CopilotKit**, **assistant-ui**, **Tambo AI**, **Chainlit**, **Gradio 5**, **Google ADK Web UI**, **Native.Builder** | Streaming chat, tool-call cards, reasoning blocks, Generative UI, HITL approvals without hand-building React UI. |
| **Agent Orchestration** | **Vercel AI SDK**, **Mastra** (TS), **PydanticAI** (Py), **LangGraph**, **OpenAI Agents SDK**, **Claude Agent SDK**, **Google ADK**, **Agno**, **CrewAI** | Multi-step loops, structured outputs, handoffs, retries, state persistence. |
| **MCP & Tool Builders** | **FastMCP** (Py), **`@modelcontextprotocol/sdk` / `xmcp`** (TS), **Gradio MCP**, **Wellknown** *(Partner)* | Building, exposing, and discovering standardized agent tools rapidly. |
| **Pre-Built SaaS Actions** | **Composio**, **Arcade.dev**, **Pipedream MCP** | Giving your agent authenticated access to 100+ SaaS apps in 5 minutes (no OAuth plumbing). |
| **Web, Search & Scraping** | **Firecrawl**, **Tavily**, **Exa**, **Jina Reader**, **Browserbase + Stagehand** | Clean LLM-ready web data, deep research, and resilient AI browser control. |
| **Document / Voice / Multimodal** | **LlamaParse / Unstructured / Mistral OCR** (PDFs/docs), **LiveKit Agents / Vapi / ElevenLabs** (realtime voice) | Vertical agents processing messy PDFs/invoices/contracts or realtime voice workflows. |
| **Isolated Sandboxes** | **Sandcovery** *(Partner)*, **BoxLite** *(Partner)*, **E2B**, **Daytona**, **Modal** | Safe agent code execution, file manipulation, and reproducible workspaces. |
| **Memory & Realtime DB** | **Mem0**, **Zep**, **Convex**, **Supabase (pgvector)**, **Upstash (Redis + Vector + Workflow)** | Persistent user/agent memory, hybrid RAG, and live UI sync with zero ops. |
| **Observability & Traces** | **Langfuse**, **Pydantic Logfire**, **Arize Phoenix**, **Braintrust**, **Helicone** | Showing judges real execution traces, latency, token cost, and eval scores (huge boost on *Technical Execution*). |

---

## Part 3: Quick Recommendation by Goal

* **Want maximum jury polish in TypeScript (Track 1)?** → `Next.js + Vercel AI SDK + AI Elements + Mastra (or CopilotKit) + Sandcovery/BoxLite + Langfuse`
* **Want fastest deep domain agent in Python (Track 1)?** → `PydanticAI + FastMCP + CopilotKit (or Chainlit) + Mem0 + Logfire`
* **Competing in Track 2 (Tools/MCP) + targeting Sponsor Prizes?** → `FastMCP (or Cloudflare Remote MCP) + Wellknown registry + Sandcovery/BoxLite sandbox + tiny Vercel AI SDK playground to prove live agent consumption`
