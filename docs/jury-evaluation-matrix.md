# AGENT STACK 48 — Jury Evaluation Matrix

Both **Track 1 (Specialized AI Agents)** and **Track 2 (Tools & Toolkits)** compete for the same main prize pool. To judge both tracks fairly on a 48-hour sprint, the jury evaluates every submission across the four official pillars using a weighted scoring matrix, calibrated by track-specific checkpoints and pass/fail gatekeepers.

---

## 1. Core Jury Evaluation Matrix (100 Points Total)

Each criterion is scored from **1 (Weak)** to **5 (Exceptional)** and multiplied by its weight.

| Criterion | Weight | What the Jury Evaluates | 1 (Poor) | 3 (Solid) | 5 (Winning) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Technical Execution** | **30%** | Architecture quality, agentic orchestration / API design, error handling, edge-case resilience, latency/cost awareness, and code cleanliness. | Thin prompt wrapper, fragile glue code, frequent crashes. | Clean, modular build; handles happy path and basic failures gracefully. | Production-minded engineering; robust state/tool handling, retries, guardrails, clean schemas/abstractions. |
| **Demonstrated Functionality & Reproducibility** | **25%** | Live working demo, reproducible workflow, clear README/setup, verifiable end-to-end execution (no smoke and mirrors). | Slides/mockups only, broken demo, or impossible to run locally. | Working demo on core flow; repo can be reproduced with minor friction. | Seamless end-to-end live demo on realistic inputs; one-command or crystal-clear reproducible setup + tests/logs. |
| **Practical Utility** | **25%** | Real-world value for a specific industry, profession, or developer workflow; measurable time/error reduction; immediate usability. | Toy problem, generic chatbot, or unclear target user. | Solves a real pain point with clear workflow value for a defined audience. | High-impact, immediately adoptable solution with clear ROI and realistic workflow integration. |
| **Innovation & Differentiation** | **20%** | Novel approach to agent capability, reasoning, tooling, or ecosystem gaps; non-obvious design choices beyond standard tutorials. | Clone of an existing tutorial or commodity tool with no twist. | Smart combination of existing patterns applied thoughtfully to a niche. | Fresh paradigm, clever unlock of a hard bottleneck, or genuinely new capability for agents. |

---

## 2. Track-Specific Calibration (How the Jury Levels the Field)

Because a vertical agent and a standalone MCP server are very different artifacts, the jury applies a track-specific lens inside **Technical Execution** and **Practical Utility**:

### Track 1: Specialized AI Agents
* **Anti-Chatbot Test:** Does it actually *act* (multi-step reasoning, tool use, verification, state management, structured outputs) rather than just answer questions?
* **Domain Depth:** Are domain-specific rules, formats, edge cases, and failure modes baked into the workflow (e.g., citations/audit trails for compliance, structured diffs for code/docs)?
* **Reliability & Observability:** Can the user inspect *why* the agent took an action, recover from tool errors, or approve high-risk steps?

### Track 2: Tools & Toolkits for AI Agents (MCP, SDK, API, Connectors)
* **Agent Ergonomics (AX) & Developer Experience (DX):** Are tool descriptions, input/output schemas, and error messages designed so an LLM can call them reliably without hallucinating arguments?
* **Interoperability & Standards:** Does it plug cleanly into existing agent ecosystems (e.g., standard MCP protocol, OpenAPI/JSON Schema, framework-agnostic SDK)?
* **Proof of Agent Consumption:** Even though a full agent isn't required, did the team demonstrate a real AI agent successfully calling the tool to accomplish something it couldn't do before?
* **Safety & Isolation:** If the tool interacts with external systems, files, or code execution, does it enforce sensible boundaries/permissions?

---

## 3. Sponsor Prize Matrix (Evaluated Separately)

Using partner tools (**Native.Builder**, **Sandcovery**, **Wellknown**, **BoxLite**) is optional and **does not penalize** open-stack submissions in the main pool. For dedicated sponsor prizes (e.g., **Wellknown Prize**, **Sandcovery Prize**), judges score an additional rubric:

1. **Depth of Integration (40%):** Is the partner tool central to the architecture, or bolted on superficially just to qualify?
2. **Ecosystem Showcase (35%):** Does the project highlight a compelling, non-obvious use case of the partner's capabilities (e.g., discovering/indexing live MCPs via Wellknown, isolated execution via BoxLite)?
3. **Polish & Readiness (25%):** Could the sponsor showcase this project publicly as a reference example?

---

## 4. Jury Gatekeepers & Instant Red Flags

Before awarding top scores, judges check for disqualifying weaknesses common in 48-hour hackathons:
* **Mocked Intelligence:** Hardcoded outputs or scripted responses disguised as live agent execution.
* **Unverifiable Claims:** A polished pitch video with an empty, broken, or undocumented repository.
* **Scope Bloat over Working Core:** Ten half-broken features always lose to one sharp, reliable end-to-end workflow.
* **Submission Hygiene:** Missing demo video, unclear problem statement, or missing instructions to reproduce before the **Sunday, 13 Dec 2026 (22:00–23:00 WIB)** deadline.
