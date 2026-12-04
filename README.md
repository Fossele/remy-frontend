# Remy

Remy is a neighborhood community app for finding and organizing local communities. Residents can discover neighborhoods, request membership, and—once verified—use community spaces to chat, learn about their neighborhood, and coordinate shared project funds.

## What you can do

- Create an account, sign in, and keep an authenticated session with automatic access-token refresh.
- Search and discover neighborhoods, create one, view its details, and request to join.
- Use neighborhood channels for real-time chat, including message history, editing and deleting your own messages, and reporting messages.
- Create community funds, contribute through the backend's payment flow, and manage withdrawal requests with approvals and payout status.
- Access neighborhood features according to membership status; verified membership is required for the member workspace.

## Tech stack

- React 19 and TypeScript
- Vite
- React Router
- Tailwind CSS
- Axios for REST API requests
- STOMP over SockJS for real-time chat
- Vitest and Testing Library

## Getting started

### Requirements

- Node.js and npm
- The Remy backend running locally or at a reachable URL. The frontend does not include or start the backend.

### Install and run

```bash
npm install
cp .env.example .env
npm run dev
```

By default, the frontend expects the API at `http://localhost:8080`. Open the local URL printed by Vite. The backend must provide the REST API and WebSocket endpoint used by the app.

### Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080` | Base URL for the backend REST API. During development, Vite also proxies `/chatt` to this host for WebSocket connections. |
| `VITE_WS_URL` | `/chatt` in development; `${VITE_API_URL}/chatt` otherwise | SockJS endpoint used for neighborhood chat. Set this when the WebSocket endpoint is hosted at a different URL. |

Values with the `VITE_` prefix are included in the frontend build, so do not put secrets or private credentials in them.

## Development commands

```bash
npm run dev       # Start the Vite development server
npm run build     # Type-check and create a production build in dist/
npm run preview   # Serve the production build locally
npm run lint      # Run ESLint
npm test          # Run the Vitest test suite
```

## Project structure

```text
src/
  components/     Shared app shell, chat, neighborhood, funds, and modal UI
  features/auth/  Sign-in, registration, and authentication helpers
  hooks/          Neighborhood and real-time chat state
  layouts/        Authenticated application layout
  pages/          Neighborhood discovery, detail, creation, and status pages
  routes/         Route definitions and authentication/membership guards
  api.ts          API client, bearer-token handling, and refresh flow
  types.ts        Shared frontend data types
docs/
  frontend-integration.md  Backend API and WebSocket integration reference
```

## Backend integration

The app communicates with the backend over REST for authentication, neighborhood membership, channels, messages, and funds. Chat uses a SockJS connection with STOMP subscriptions. The backend is responsible for authorization and for payment processing; the frontend redirects to the payment link returned by the API and does not handle payment credentials.

See [`docs/frontend-integration.md`](docs/frontend-integration.md) for the API shapes, WebSocket destinations, and details of the neighborhood, messaging, and funds flows.
