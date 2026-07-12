# Ammar AI Chat

A personal AI chat assistant: users sign up/sign in, then chat with an OpenAI-backed assistant across multiple saved, per-user conversations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/ammar-ai-chat run dev` — run the chat web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, `OPENAI_API_KEY` (user-provided key, not the Replit AI Integrations proxy)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Auth: Replit-managed Clerk (email/password + Google)
- AI: OpenAI Chat Completions API (streamed via SSE), using the user's own `OPENAI_API_KEY`

## Where things live

- `artifacts/ammar-ai-chat/` — React + Vite web app (landing page, Clerk sign-in/sign-up, chat UI)
- `artifacts/api-server/` — shared Express API (Clerk middleware + proxy, `/api/chat/*` routes, OpenAI streaming)
- `lib/db/src/schema/conversations.ts`, `lib/db/src/schema/messages.ts` — chat DB schema (conversations scoped by Clerk `userId`)
- `lib/api-spec/openapi.yaml` — API contract (health + chat conversations/messages)

## Architecture decisions

- The user declined the Replit AI Integrations OpenAI upgrade, so chat uses a user-supplied `OPENAI_API_KEY` directly via the `openai` npm package in `artifacts/api-server/src/lib/openai.ts`, instead of the managed AI Integrations proxy.
- Conversations/messages are stored in Postgres with a `userId` column (Clerk user id) rather than a foreign key to a local users table — there is no local user table since Clerk is the source of truth for identity.
- Sending a message is a raw SSE endpoint (`POST /api/chat/conversations/:id/messages`), not a generated Orval hook, because Orval doesn't model streaming responses. The frontend has a hand-written `use-chat-stream` hook for it.
- All chat routes require Clerk auth (`requireAuth` middleware using `getAuth`); every query is scoped to the authenticated user's `userId`.

## Product

- Landing page for signed-out visitors; signed-in users land directly on the chat view.
- Sidebar with full conversation CRUD (create, rename, delete); main panel streams the assistant's reply live as it generates.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Clerk's `shadcn` theme preset requires `@import '@clerk/themes/shadcn.css'` plus a leading `@layer theme, base, clerk, components, utilities;` statement in `index.css`, and `tailwindcss({ optimize: false })` in `vite.config.ts` — otherwise Clerk UI colors fall back to defaults (or break in prod builds). See the `clerk-auth` skill.
- The API server's OpenAI key is the user's own secret, not a Replit-managed integration — don't attempt to re-run `setupReplitAIIntegrations` for this project.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
