---
name: User-supplied OpenAI key path
description: What to do when setupReplitAIIntegrations for OpenAI is declined/unavailable (e.g. requires account upgrade).
---

`setupReplitAIIntegrations({ providerSlug: "openai" })` can fail with `status: "awaiting_account_upgrade"` if the workspace isn't on a plan that includes the managed AI Integrations proxy, and the user may decline the upgrade prompt.

**Why:** the managed proxy is billed differently from a user's own OpenAI account; not every user wants that tradeoff, and retrying the same setup call after a decline just re-triggers the same blocked flow.

**How to apply:** do not retry `setupReplitAIIntegrations` after a decline. Instead call `requestSecrets({ keys: ["OPENAI_API_KEY"] })` to collect the user's own key, then use the `openai` npm package directly server-side (`new OpenAI({ apiKey: process.env.OPENAI_API_KEY })`) instead of the AI Integrations base URL/proxy pattern from the ai-integrations-openai skill. Note this deviation in `replit.md` so future sessions don't assume the managed proxy is in use.
