# Copilot instructions

## Build, test, and lint

- `npm run dev` starts the Vite development server.
- `npm run build` runs the TypeScript project build (`tsc -b`) and creates the production bundle in `dist/`.
- `npm run lint` runs ESLint.
- `npm test` runs Vitest once. Run one file with `npm test -- src/App.test.tsx`, or one named test with `npm test -- src/App.test.tsx -t "sends a chat message"`.
- `npm run preview` serves the production build locally.

The frontend expects the Remy backend to be running. Configure `VITE_API_URL` and, when needed, `VITE_WS_URL` in `.env`; these `VITE_` values are shipped to the browser and must not contain secrets. In development, Vite proxies `/chatt` to the API host for WebSocket connections.

## Architecture

- `src/main.tsx` mounts the app under `BrowserRouter`; `src/routes/AppRoutes.tsx` defines public and protected pages. `RequireAuth` gates signed-in routes, and `RequireMembership` gates the member workspace. The shared `AppLayout` provides the app shell and passes the selected neighborhood and channel refresh state to nested pages through outlet context.
- Neighborhood discovery, creation, and membership status are separate pages. A selected verified neighborhood is persisted in `localStorage` as `selectedNeighborhood`; auth tokens and pending membership state use `sessionStorage`. Keep route guards and the selection flow consistent when changing access behavior.
- `src/api.ts` is the shared Axios client: it adds the bearer token, converts backend Problem Details into `ApiError`, and refreshes expired access tokens before retrying requests. Use it for REST calls rather than creating separate clients. Auth-specific operations and token persistence are in `src/features/auth/authService.ts`.
- Feature pages and shared UI live in `src/pages/` and `src/components/`; reusable remote state/side effects live in `src/hooks/`. `useNeighborhoods` handles discovery and membership data; `useChat` owns channel/history loading and the STOMP-over-SockJS connection. Chat history comes from REST, while new and mutated messages arrive through channel subscriptions.
- Neighborhood channels, memberships, funds, and withdrawal flows are backend-owned. Consult `docs/frontend-integration.md` before changing endpoint payloads, response handling, or chat destinations. `docs/frontend-design.md` captures product and UX constraints, including privacy and clear payment/withdrawal states.

## Codebase conventions

- Keep shared API and UI domain shapes in `src/types.ts`. Keep authentication request/token logic in `src/features/auth/authService.ts`; components and hooks should use the shared `api` client.
- Treat backend responses as the source of truth for permissions and payment state. The frontend gates workspace routes based on local auth/selected-neighborhood state, while the backend remains responsible for authorization and payment processing.
- API errors may contain both a Problem Details `detail` and field-specific `errors`. Use the auth service helpers (`getErrorMessage`, `getFieldErrors`) where appropriate so forms can display server validation without exposing raw transport errors.
- Keep chat transport concerns in `useChat`; UI components receive state and callbacks via props. Message events can represent create, edit, or delete mutations and may use alternate backend field names, so preserve the normalization at the hook boundary.
- Tests use Vitest with jsdom and `src/test/setup.ts`; app-level integration tests are in `src/App.test.tsx` and use Testing Library with mocked REST/WebSocket behavior.
